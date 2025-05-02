/**
 * Type definition for ProductRecommendation
 * Duplicated here to avoid server-side imports in client code
 */
export interface ProductRecommendation {
  id: number;
  name: string;
  brand: string;
  price: string;
  description: string;
  imageUrl: string;
  productUrl?: string;
  backupImageUrl?: string;
  backupImageUrls?: string[];
  tags?: string[];
  colors?: string[];
  sizes?: string[];
  relevanceScore?: number;
  matchingTags?: string[];
  source?: string;
  gender?: string;
}

/**
 * Filter products by style keywords
 * Returns products that have at least one matching tag with the provided style keywords
 * 
 * @param products Array of products to filter
 * @param styleKeywords Array of style keywords to match against product tags
 * @returns Filtered array of products that match at least one style keyword
 */
export function filterProductsByStyle(
  products: ProductRecommendation[],
  styleKeywords: string[]
): ProductRecommendation[] {
  // If no style keywords provided, return all products
  if (!styleKeywords || styleKeywords.length === 0) {
    return products;
  }

  // Track how many products were filtered
  const originalCount = products.length;
  
  // Filter products that have matching tags with the style keywords
  const filtered = products.filter(product => {
    const productTags = product.tags || [];
    
    // Check if any of the product's tags match any of the style keywords
    const hasMatchingTag = productTags.some((tag: string) => 
      styleKeywords.some((keyword: string) => 
        tag.toLowerCase().includes(keyword.toLowerCase()) || 
        keyword.toLowerCase().includes(tag.toLowerCase())
      )
    );
    
    return hasMatchingTag;
  });
  
  // Log the filtering results
  console.log(`[styleFiltering] Filtered products by style keywords: ${originalCount} → ${filtered.length}`);
  if (filtered.length > 0) {
    console.log(`[styleFiltering] Style keywords used: ${styleKeywords.join(', ')}`);
  } else {
    console.log(`[styleFiltering] Warning: No products match style keywords: ${styleKeywords.join(', ')}`);
  }
  
  return filtered;
}

/**
 * Filter products by price range
 * 
 * @param products Array of products to filter
 * @param minPrice Minimum price (inclusive)
 * @param maxPrice Maximum price (inclusive)
 * @returns Filtered array of products within the price range
 */
export function filterProductsByPrice(
  products: ProductRecommendation[],
  minPrice?: number,
  maxPrice?: number
): ProductRecommendation[] {
  // If no price limits provided, return all products
  if (minPrice === undefined && maxPrice === undefined) {
    return products;
  }

  const originalCount = products.length;
  
  // Filter products based on price
  const filtered = products.filter(product => {
    // Extract numeric price value from string (remove currency symbols, commas, etc.)
    const priceString = product.price || '0';
    const numericPrice = parseFloat(priceString.replace(/[^0-9.]/g, ''));
    
    // Apply min/max price filters if provided
    if (minPrice !== undefined && numericPrice < minPrice) {
      return false;
    }
    if (maxPrice !== undefined && numericPrice > maxPrice) {
      return false;
    }
    
    return true;
  });
  
  // Log the filtering results
  console.log(`[priceFiltering] Filtered products by price range (${minPrice || 0} - ${maxPrice || '∞'}): ${originalCount} → ${filtered.length}`);
  
  return filtered;
}

/**
 * Filter products by brand
 * 
 * @param products Array of products to filter
 * @param brands Array of brand names to include
 * @returns Filtered array of products from the specified brands
 */
export function filterProductsByBrand(
  products: ProductRecommendation[],
  brands: string[]
): ProductRecommendation[] {
  // If no brands specified, return all products
  if (!brands || brands.length === 0) {
    return products;
  }

  const originalCount = products.length;
  
  // Normalize brand names for case-insensitive comparison
  const normalizedBrands = brands.map(brand => brand.toLowerCase());
  
  // Filter products by brand
  const filtered = products.filter(product => {
    const productBrand = product.brand?.toLowerCase() || '';
    return normalizedBrands.some(brand => productBrand.includes(brand));
  });
  
  // Log the filtering results
  console.log(`[brandFiltering] Filtered products by brands (${brands.join(', ')}): ${originalCount} → ${filtered.length}`);
  
  return filtered;
}

/**
 * Filter products by source/retailer
 * 
 * @param products Array of products to filter
 * @param sources Array of source/retailer names to include
 * @returns Filtered array of products from the specified sources
 */
export function filterProductsBySource(
  products: ProductRecommendation[],
  sources: string[]
): ProductRecommendation[] {
  // If no sources specified, return all products
  if (!sources || sources.length === 0) {
    return products;
  }

  const originalCount = products.length;
  
  // Normalize source names for case-insensitive comparison
  const normalizedSources = sources.map(source => source.toLowerCase());
  
  // Filter products by source
  const filtered = products.filter(product => {
    const productSource = product.source?.toLowerCase() || '';
    return normalizedSources.some(source => productSource === source);
  });
  
  // Log the filtering results
  console.log(`[sourceFiltering] Filtered products by sources (${sources.join(', ')}): ${originalCount} → ${filtered.length}`);
  
  return filtered;
}

/**
 * Apply multiple filters to products in sequence
 * 
 * @param products Array of products to filter
 * @param filters Object containing various filter criteria
 * @returns Filtered array of products matching all filter criteria
 */
export function applyAllFilters(
  products: ProductRecommendation[],
  filters: {
    styleKeywords?: string[];
    brands?: string[];
    sources?: string[];
    minPrice?: number;
    maxPrice?: number;
    gender?: string;
  }
): ProductRecommendation[] {
  let filteredProducts = [...products];
  
  // Apply style keyword filtering
  if (filters.styleKeywords && filters.styleKeywords.length > 0) {
    filteredProducts = filterProductsByStyle(filteredProducts, filters.styleKeywords);
  }
  
  // Apply brand filtering
  if (filters.brands && filters.brands.length > 0) {
    filteredProducts = filterProductsByBrand(filteredProducts, filters.brands);
  }
  
  // Apply source filtering
  if (filters.sources && filters.sources.length > 0) {
    filteredProducts = filterProductsBySource(filteredProducts, filters.sources);
  }
  
  // Apply price range filtering
  filteredProducts = filterProductsByPrice(filteredProducts, filters.minPrice, filters.maxPrice);
  
  // Log the overall filtering results
  console.log(`[allFilters] Applied all filters: ${products.length} → ${filteredProducts.length} products`);
  
  return filteredProducts;
}