/**
 * URL Validator and Generator Utility
 * 
 * Provides functions to validate and generate fallback URLs for fashion product images and links.
 * Ensures that product URLs are correctly formatted for each retailer.
 */

type RetailerType = 'ssense' | 'nordstrom' | 'asos' | 'farfetch' | 'zalando' | 'other';

/**
 * Validates a product URL based on the expected format for a retailer
 * @param url The URL to validate
 * @param retailer The retailer the URL should be from
 * @returns Boolean indicating if the URL matches expected pattern
 */
export function validateProductUrl(url: string, retailer: RetailerType): boolean {
  if (!url) return false;
  
  try {
    const parsedUrl = new URL(url);
    
    switch (retailer) {
      case 'ssense':
        return parsedUrl.hostname.includes('ssense.com') && 
               /\/[a-z]{2}-[a-z]{2}\/(men|women)\//.test(parsedUrl.pathname);
      
      case 'nordstrom':
        return parsedUrl.hostname.includes('nordstrom.com') && 
               (parsedUrl.pathname.startsWith('/s/') || parsedUrl.pathname.startsWith('/browse/'));
      
      case 'asos':
        return parsedUrl.hostname.includes('asos.com') && 
               (parsedUrl.pathname.includes('/prd/') || parsedUrl.pathname.includes('/products/'));
      
      case 'farfetch':
        return parsedUrl.hostname.includes('farfetch.com') && 
               (parsedUrl.pathname.includes('/item-') || parsedUrl.pathname.includes('/shopping/'));
      
      case 'zalando':
        return parsedUrl.hostname.includes('zalando.') && 
               parsedUrl.pathname.includes('/item/');
      
      default:
        // Basic URL validation for other retailers
        return parsedUrl.protocol === 'https:' && parsedUrl.hostname.length > 0;
    }
  } catch (error) {
    // URL parsing failed
    console.error(`URL validation error for ${url}:`, error);
    return false;
  }
}

/**
 * Generates a proper product URL if the provided one seems malformed
 * @param url The original product URL
 * @param productId The product ID
 * @param retailer The retailer to format the URL for
 * @param gender Optional gender parameter for gender-specific paths
 * @returns A corrected URL or the original if it can't be fixed
 */
export function generateProductUrl(
  url: string, 
  productId: number | string, 
  retailer: RetailerType,
  gender: 'men' | 'women' | 'unisex' = 'unisex'
): string {
  // If URL is valid, return it
  if (validateProductUrl(url, retailer)) {
    return url;
  }
  
  // Otherwise, try to generate a correct URL
  try {
    switch (retailer) {
      case 'ssense':
        const genderPath = gender === 'unisex' ? 'men' : gender;
        return `https://www.ssense.com/en-us/${genderPath}/product/name/${productId}`;
      
      case 'nordstrom':
        return `https://www.nordstrom.com/s/product/${productId}`;
      
      case 'asos':
        const asosDomain = gender === 'men' ? 'men' : 'women';
        return `https://www.asos.com/${asosDomain}/prd/${productId}`;
      
      case 'farfetch':
        return `https://www.farfetch.com/shopping/item-${productId}.aspx`;
      
      case 'zalando':
        return `https://www.zalando.com/item/${productId}/`;
      
      default:
        // Return original URL if we can't generate a better one
        return url;
    }
  } catch (error) {
    console.error(`URL generation error for ${retailer} product ${productId}:`, error);
    return url;
  }
}

/**
 * Generate fallback image URLs for a product based on retailer patterns
 * @param originalUrl The original image URL
 * @param productId The product ID
 * @param retailer The retailer to format the URL for
 * @returns Array of alternate image URLs to try
 */
export function generateImageFallbacks(
  originalUrl: string,
  productId: number | string,
  retailer: RetailerType
): string[] {
  const fallbacks: string[] = [];
  
  if (!originalUrl) {
    return fallbacks;
  }
  
  // Add original URL to the list if it exists
  if (originalUrl && !fallbacks.includes(originalUrl)) {
    fallbacks.push(originalUrl);
  }
  
  // Generate retailer-specific fallbacks
  switch (retailer) {
    case 'ssense':
      // SSENSE CDN has several URL patterns
      fallbacks.push(`https://img.ssensemedia.com/images/b_white,c_lpad,g_center,h_1412,w_940/c_scale,h_820/f_auto,q_auto/${productId}_1/product.jpg`);
      fallbacks.push(`https://img.ssensemedia.com/image/upload/w_940,q_90,f_jpg/${productId}_1.jpg`);
      fallbacks.push(`https://img.ssensemedia.com/images/${productId}_1.jpg`);
      break;
      
    case 'nordstrom':
      // Nordstrom has various CDN patterns
      fallbacks.push(`https://n.nordstrommedia.com/id/sr_${productId}.jpg`);
      fallbacks.push(`https://media.nordstrom.com/images/store/product/${productId}?h=780&w=600&quality=90`);
      fallbacks.push(`https://n.nordstrommedia.com/ImageGallery/store/product/${productId}?h=780&w=600`);
      break;
      
    case 'asos':
      // ASOS image CDN patterns
      fallbacks.push(`https://images.asos-media.com/products/${productId}/image.jpg`);
      fallbacks.push(`https://images.asos-media.com/products/${productId}-1.jpg`);
      break;
      
    case 'farfetch':
      // Farfetch CDN patterns
      fallbacks.push(`https://cdn-images.farfetch-contents.com/15/60/21/37/15602137_28440023_1000.jpg`.replace('15602137', String(productId)));
      break;
      
    case 'zalando':
      // Zalando CDN patterns - no consistent pattern to generate
      break;
      
    default:
      // No additional fallbacks for unknown retailers
      break;
  }
  
  // Remove duplicates while maintaining order
  const uniqueFallbacks: string[] = [];
  fallbacks.forEach(url => {
    if (!uniqueFallbacks.includes(url)) {
      uniqueFallbacks.push(url);
    }
  });
  
  return uniqueFallbacks;
}

/**
 * Checks if a URL is from a specific retailer
 * @param url The URL to check
 * @param retailer The retailer to check against
 * @returns Boolean indicating if the URL is from the specified retailer
 */
export function isRetailerUrl(url: string, retailer: RetailerType): boolean {
  if (!url) return false;
  
  try {
    const parsedUrl = new URL(url);
    
    switch (retailer) {
      case 'ssense':
        return parsedUrl.hostname.includes('ssense.com') || parsedUrl.hostname.includes('ssensemedia.com');
      
      case 'nordstrom':
        return parsedUrl.hostname.includes('nordstrom.com') || parsedUrl.hostname.includes('nordstrommedia.com');
      
      case 'asos':
        return parsedUrl.hostname.includes('asos.com') || parsedUrl.hostname.includes('asos-media.com');
      
      case 'farfetch':
        return parsedUrl.hostname.includes('farfetch.com') || parsedUrl.hostname.includes('farfetch-contents.com');
      
      case 'zalando':
        return parsedUrl.hostname.includes('zalando.') || parsedUrl.hostname.includes('ztat.');
      
      default:
        return false;
    }
  } catch {
    return false;
  }
}

/**
 * Determines the retailer based on a product or image URL
 * @param url The URL to analyze
 * @returns The detected retailer or 'other' if unknown
 */
export function detectRetailerFromUrl(url: string): RetailerType {
  if (!url) return 'other';
  
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    
    if (hostname.includes('ssense')) return 'ssense';
    if (hostname.includes('nordstrom')) return 'nordstrom';
    if (hostname.includes('asos')) return 'asos';
    if (hostname.includes('farfetch')) return 'farfetch';
    if (hostname.includes('zalando')) return 'zalando';
    
    return 'other';
  } catch {
    return 'other';
  }
}