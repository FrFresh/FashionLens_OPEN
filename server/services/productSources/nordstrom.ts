import fetch from 'node-fetch';
import { ProductRecommendation, ProductSource, ProductSourceOptions } from './types';

/**
 * Helper function to normalize Nordstrom URLs
 * @param url - The URL to normalize
 * @returns A fully-qualified URL to the Nordstrom product
 */
export function normalizeNordstromUrl(url: string): string {
  // If already a full URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // Handle relative URLs
  if (url.startsWith('/s/') || url.startsWith('/browse/') || url.startsWith('/shop/')) {
    return `https://www.nordstrom.com${url}`;
  }
  
  // Handle other cases - for product IDs or incomplete paths
  if (url.startsWith('s/') || url.startsWith('browse/') || url.startsWith('shop/')) {
    return `https://www.nordstrom.com/${url}`;
  }
  
  // For product IDs (numeric)
  if (/^\d+$/.test(url)) {
    return `https://www.nordstrom.com/s/${url}`;
  }
  
  // Default - if we can't determine the pattern, create a search URL
  return `https://www.nordstrom.com/s?query=${encodeURIComponent(url)}`;
}

/**
 * Nordstrom product source implementation
 * Uses direct search and filters for higher-end fashion items
 */
export class NordstromSource implements ProductSource {
  name = 'nordstrom';
  baseUrl = 'https://www.nordstrom.com';
  maxResults = 3;
  
  constructor(options?: ProductSourceOptions) {
    if (options?.baseUrl) this.baseUrl = options.baseUrl;
    if (options?.maxResults) this.maxResults = options.maxResults;
  }
  
  /**
   * Check if Nordstrom is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      // Simple HEAD request to check if Nordstrom is available
      // Set a timeout for the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${this.baseUrl}`, {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      return response.ok;
    } catch (error) {
      console.error(`[NordstromSource] isAvailable check failed:`, error);
      return false;
    }
  }
  
  /**
   * Construct a Nordstrom search URL based on search parameters
   */
  private constructNordstromUrl(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): string {
    // Determine gender department
    let department = '';
    if (gender === 'men' || gender === 'male') {
      department = 'Men';
    } else if (gender === 'women' || gender === 'female') {
      department = 'Women';
    } else if (gender === 'unisex') {
      // For unisex, we'll use the Kids section which often has more gender-neutral options
      // or choose based on the specific items being searched for
      const femaleItems = ['dress', 'skirt', 'blouse', 'gown', 'heels'];
      const maleItems = ['suit', 'tie', 'tuxedo', 'briefcase'];
      
      if (styleKeywords.some(kw => femaleItems.some(item => kw.includes(item)))) {
        department = 'Women';
      } else if (styleKeywords.some(kw => maleItems.some(item => kw.includes(item)))) {
        department = 'Men';
      } else {
        // Use Home department for truly neutral searches
        department = 'Home';
      }
    } else {
      // Default to the gender that's most likely to have the requested items
      const femaleItems = ['dress', 'skirt', 'blouse', 'gown', 'heels'];
      const maleItems = ['suit', 'tie', 'briefcase', 'monk'];
      
      if (styleKeywords.some(kw => femaleItems.some(item => kw.includes(item)))) {
        department = 'Women';
      } else if (styleKeywords.some(kw => maleItems.some(item => kw.includes(item)))) {
        department = 'Men';
      } else {
        // If no specific gender cues, default to women's
        department = 'Women';
      }
    }
    
    // Try to find a specific category
    let category = '';
    
    // Category mapping for Nordstrom's structure
    const categoryMap: Record<string, string> = {
      'jacket': 'Coats & Jackets',
      'jeans': 'Jeans',
      'shirt': 'Shirts',
      'tshirt': 'T-Shirts',
      't-shirt': 'T-Shirts',
      'sweater': 'Sweaters',
      'sweatshirt': 'Sweatshirts & Hoodies',
      'hoodie': 'Sweatshirts & Hoodies',
      'pants': 'Pants',
      'trousers': 'Pants',
      'dress': 'Dresses',
      'skirt': 'Skirts',
      'blazer': 'Blazers',
      'coat': 'Coats & Jackets',
      'top': 'Tops',
      'shorts': 'Shorts',
      'polo': 'Polos',
      'suit': 'Suits, Sport Coats & Blazers',
      'activewear': 'Activewear',
      'sneakers': 'Sneakers',
      'shoes': 'Shoes',
      'boots': 'Boots',
      'sandals': 'Sandals',
      'accessories': 'Accessories',
      'jewelry': 'Jewelry',
      'bags': 'Handbags',
      'handbag': 'Handbags',
      'sunglasses': 'Sunglasses',
      'watch': 'Watches',
      'scarf': 'Scarves'
    };
    
    // Check if any of our keywords match a specific category
    for (const keyword of styleKeywords) {
      const normalizedKeyword = keyword.toLowerCase();
      if (categoryMap[normalizedKeyword]) {
        category = categoryMap[normalizedKeyword];
        break;
      }
    }
    
    // Build search query from remaining keywords if we have a category
    let searchQuery = '';
    if (category) {
      // If we have a category, use the remaining keywords for the search query
      const remainingKeywords = styleKeywords.filter(kw => 
        !Object.keys(categoryMap).some(key => kw.toLowerCase().includes(key))
      );
      if (remainingKeywords.length > 0) {
        searchQuery = remainingKeywords.join(' ');
      }
    } else {
      // If no category, use all keywords for the search query
      searchQuery = styleKeywords.join(' ');
      // Default to a general category
      category = 'All';
    }
    
    // Build the base URL for the Nordstrom search
    let url = `${this.baseUrl}/browse/${department}/${category}`;
    
    // Add search query if we have one
    if (searchQuery) {
      url += `?keyword=${encodeURIComponent(searchQuery)}`;
    }
    
    // Add color filter if available and we have a search query
    if (colors.length > 0) {
      const colorParam = searchQuery ? '&' : '?';
      
      // Map color names to Nordstrom color filters
      const colorMap: Record<string, string> = {
        'black': 'Black',
        'white': 'White',
        'blue': 'Blue',
        'red': 'Red',
        'green': 'Green',
        'yellow': 'Yellow',
        'orange': 'Orange',
        'purple': 'Purple',
        'pink': 'Pink',
        'brown': 'Brown',
        'gray': 'Grey',
        'grey': 'Grey',
        'beige': 'Beige',
        'silver': 'Silver',
        'gold': 'Gold'
      };
      
      // Find the first matching color in our map
      for (const color of colors) {
        const normalizedColor = color.toLowerCase();
        if (colorMap[normalizedColor]) {
          url += `${colorParam}color=${encodeURIComponent(colorMap[normalizedColor])}`;
          break;
        }
      }
    }
    
    console.log(`[NordstromSource] Constructed URL: ${url}`);
    return url;
  }
  
  /**
   * Fetch products from Nordstrom based on the style analysis
   */
  async fetchProducts(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): Promise<ProductRecommendation[]> {
    try {
      console.log(`[NordstromSource] Fetching products for keywords: ${styleKeywords.join(', ')}`);
      
      // Construct the appropriate Nordstrom URL based on search parameters
      const url = this.constructNordstromUrl(styleKeywords, styleCategories, colors, gender);
      
      // For now, since we can't easily scrape dynamically, we'll return placeholder data
      // In a real implementation, this would use a scraper to fetch actual products
      console.log(`[NordstromSource] NOTE: Using placeholder data as real scraping would require additional setup`);
      
      // Generate placeholder recommendations using keywords and categories
      const placeholderRecommendations: ProductRecommendation[] = [];
      
      // Try to create placeholders based on most specific keywords
      const specificKeywords = styleKeywords.filter(kw => kw.length > 3);
      const primaryKeywords = specificKeywords.length > 0 ? specificKeywords : styleKeywords;
      
      // Use styles to influence the branding of the placeholder items
      const luxuryStyles = ['luxury', 'premium', 'elegant', 'sophisticated', 'formal', 'designer'];
      const isLuxury = styleCategories.some(style => luxuryStyles.includes(style.toLowerCase()));
      
      // Create placeholders for each keyword, up to maxResults
      for (let i = 0; i < Math.min(primaryKeywords.length, this.maxResults); i++) {
        const keyword = primaryKeywords[i];
        const categories = styleCategories.length > 0 ? styleCategories : ['contemporary'];
        const mainColor = colors.length > 0 ? colors[0] : 'black';
        
        // Generate a brand based on the style
        const brands = isLuxury
          ? ['Theory', 'Vince', 'AllSaints', 'Ted Baker', 'Hugo Boss', 'Nordstrom Signature']
          : ['BP.', 'Treasure & Bond', 'Halogen', 'Zella', 'Nordstrom', 'Thread & Supply'];
        const brand = brands[Math.floor(Math.random() * brands.length)];
        
        // Generate a price based on the style (luxury costs more)
        const basePrice = isLuxury ? 150 : 60;
        const priceVariation = isLuxury ? 200 : 50;
        const price = basePrice + Math.floor(Math.random() * priceVariation);
        
        // Create product ID based on index
        const productId = 30000 + i;
        
        // Construct primary image URL for Nordstrom using their CDN format
        const primaryImageUrl = `https://n.nordstrommedia.com/id/sr_${productId}.jpg`;
        
        // Create backup image URLs using different Nordstrom CDN patterns for reliability
        const backupImageUrls = [
          // Media API format with configurable parameters
          `https://media.nordstrom.com/images/store/product/${productId}?h=780&w=600&quality=90`,
          // Alternate CDN format
          `https://n.nordstrommedia.com/ImageGallery/store/product/${productId}?h=780&w=600`,
          // Legacy format (sometimes still works)
          `https://n.nordstrommedia.com/id/${productId}.jpeg`
        ];
        
        // Product URL with SEO-friendly format
        // First, normalize brand and keyword for URL
        const normalizedBrand = brand.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
        const normalizedKeyword = keyword.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
        
        // Create a relative URL path that follows Nordstrom URL structure
        const productPath = `/s/${normalizedBrand}-${normalizedKeyword}-${productId}?color=${encodeURIComponent(mainColor)}`;
        
        // Use our normalizer to ensure we have a proper Nordstrom URL
        const productUrl = normalizeNordstromUrl(productPath);

        placeholderRecommendations.push({
          id: productId,
          name: `${brand} ${mainColor.charAt(0).toUpperCase() + mainColor.slice(1)} ${keyword.charAt(0).toUpperCase() + keyword.slice(1)}`,
          brand: brand,
          price: `$${price}`,
          description: `${categories.join(' ')} ${keyword} in ${mainColor} by ${brand}. Perfect for creating a ${isLuxury ? 'sophisticated' : 'casual'} look.`,
          imageUrl: primaryImageUrl, // Primary image URL
          backupImageUrls: backupImageUrls, // Array of backup images to try if primary fails
          productUrl: productUrl,
          tags: [keyword, ...categories],
          colors: [mainColor],
          sizes: ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
          relevanceScore: 5, // Base relevance score
          matchingTags: [`keyword:${keyword}`],
          source: this.name
        });
      }
      
      return placeholderRecommendations;
      
    } catch (error) {
      console.error(`[NordstromSource] Error fetching Nordstrom products:`, error);
      return [];
    }
  }
}