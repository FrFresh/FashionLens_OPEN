import fetch from 'node-fetch';
import { ProductRecommendation, ProductSource, ProductSourceOptions } from './types';

/**
 * ShopStyle API product source implementation
 * This would integrate with the ShopStyle API to fetch products
 */
export class ShopStyleSource implements ProductSource {
  name = 'shopstyle';
  baseUrl = 'https://api.shopstyle.com/api/v2';
  apiKey = '';
  maxResults = 3;
  
  constructor(options?: ProductSourceOptions) {
    if (options?.baseUrl) this.baseUrl = options.baseUrl;
    if (options?.maxResults) this.maxResults = options.maxResults;
    if (options?.apiKey) this.apiKey = options.apiKey;
    
    // Try to get API key from environment if not provided
    if (!this.apiKey && process.env.SHOPSTYLE_API_KEY) {
      this.apiKey = process.env.SHOPSTYLE_API_KEY;
    }
  }
  
  /**
   * Check if ShopStyle API is available and we have a valid API key
   */
  async isAvailable(): Promise<boolean> {
    // If we don't have an API key, the service is not available
    if (!this.apiKey) {
      console.log('[ShopStyleSource] No API key available, service unavailable');
      return false;
    }
    
    try {
      // Simple test query to check if the API is responding
      const testUrl = `${this.baseUrl}/brands?pid=${this.apiKey}&limit=1`;
      
      // Set a timeout for the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(testUrl, {
        method: 'GET',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      return response.ok;
    } catch (error) {
      console.error(`[ShopStyleSource] API availability check failed:`, error);
      return false;
    }
  }
  
  /**
   * Construct ShopStyle API query parameters based on search parameters
   */
  private constructShopStyleQuery(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): Record<string, string> {
    const query: Record<string, string> = {
      pid: this.apiKey,
      limit: this.maxResults.toString()
    };
    
    // Add keywords as freetext search
    if (styleKeywords.length > 0) {
      query.fts = styleKeywords.join(' ');
    }
    
    // Map gender to ShopStyle categories
    if (gender === 'female') {
      query.cat = 'womens-clothes';
    } else if (gender === 'male') {
      query.cat = 'mens-clothes';
    } else {
      // Default to a general category if gender is ambiguous
      // Check keywords to see if we can determine a better category
      const femaleItems = ['dress', 'skirt', 'blouse', 'gown', 'heels'];
      const maleItems = ['suit', 'tie', 'briefcase', 'monk'];
      
      if (styleKeywords.some(kw => femaleItems.some(item => kw.includes(item)))) {
        query.cat = 'womens-clothes';
      } else if (styleKeywords.some(kw => maleItems.some(item => kw.includes(item)))) {
        query.cat = 'mens-clothes';
      }
    }
    
    // Add color filters if available
    if (colors.length > 0) {
      // Map color names to ShopStyle color IDs
      const colorMap: Record<string, string> = {
        'black': 'black',
        'white': 'white',
        'blue': 'blue',
        'red': 'red',
        'green': 'green',
        'yellow': 'yellow',
        'orange': 'orange',
        'purple': 'purple',
        'pink': 'pink',
        'brown': 'brown',
        'gray': 'gray',
        'grey': 'gray',
        'beige': 'beige',
        'silver': 'silver',
        'gold': 'gold'
      };
      
      // Find the first matching color in our map
      for (const color of colors) {
        const normalizedColor = color.toLowerCase();
        if (colorMap[normalizedColor]) {
          query.fl = colorMap[normalizedColor]; // fl is the color filter parameter
          break;
        }
      }
    }
    
    return query;
  }
  
  /**
   * Fetch products from ShopStyle API based on the style analysis
   */
  async fetchProducts(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): Promise<ProductRecommendation[]> {
    try {
      console.log(`[ShopStyleSource] Fetching products for keywords: ${styleKeywords.join(', ')}`);
      
      // If no API key, return empty results
      if (!this.apiKey) {
        console.log('[ShopStyleSource] No API key available, returning empty results');
        return [];
      }
      
      // Construct the API query parameters
      const queryParams = this.constructShopStyleQuery(styleKeywords, styleCategories, colors, gender);
      
      // Build the API URL
      const queryString = Object.entries(queryParams)
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&');
      
      const apiUrl = `${this.baseUrl}/products?${queryString}`;
      console.log(`[ShopStyleSource] API URL: ${apiUrl}`);
      
      // For now, since we don't have a real API key, we'll return placeholder data
      // In a real implementation, this would make an actual API call
      console.log(`[ShopStyleSource] NOTE: Using placeholder data as real API call would require an API key`);
      
      // Generate placeholder recommendations using keywords and categories
      const placeholderRecommendations: ProductRecommendation[] = [];
      
      // Try to create placeholders based on most specific keywords
      const specificKeywords = styleKeywords.filter(kw => kw.length > 3);
      const primaryKeywords = specificKeywords.length > 0 ? specificKeywords : styleKeywords;
      
      // Define possible ShopStyle retailers for variety
      const retailers = [
        'Nordstrom',
        'Bloomingdale\'s',
        'Saks Fifth Avenue',
        'Neiman Marcus',
        'Farfetch',
        'Net-a-Porter',
        'REVOLVE',
        'Shopbop',
        'ASOS',
        'H&M'
      ];
      
      // Define possible brands based on styles
      const luxuryBrands = [
        'Gucci',
        'Prada',
        'Balenciaga',
        'Saint Laurent',
        'Versace',
        'Burberry',
        'Valentino',
        'Fendi'
      ];
      
      const contemporaryBrands = [
        'Theory',
        'Vince',
        'AllSaints',
        'Rag & Bone',
        'J.Crew',
        'Club Monaco',
        'COS',
        'Madewell'
      ];
      
      const streetwearBrands = [
        'Nike',
        'Adidas',
        'Champion',
        'Stussy',
        'The North Face',
        'Supreme',
        'Off-White',
        'Carhartt WIP'
      ];
      
      // Determine which brand list to use based on style categories
      let brandList = contemporaryBrands;
      if (styleCategories.some(cat => ['luxury', 'elegant', 'sophisticated', 'formal'].includes(cat.toLowerCase()))) {
        brandList = luxuryBrands;
      } else if (styleCategories.some(cat => ['streetwear', 'urban', 'casual', 'athletic'].includes(cat.toLowerCase()))) {
        brandList = streetwearBrands;
      }
      
      // Create placeholders for each keyword, up to maxResults
      for (let i = 0; i < Math.min(primaryKeywords.length, this.maxResults); i++) {
        const keyword = primaryKeywords[i];
        const categories = styleCategories.length > 0 ? styleCategories : ['contemporary'];
        const mainColor = colors.length > 0 ? colors[0] : 'black';
        
        // Select random brand and retailer
        const brand = brandList[Math.floor(Math.random() * brandList.length)];
        const retailer = retailers[Math.floor(Math.random() * retailers.length)];
        
        // Generate price based on brand list (luxury costs more)
        const basePrice = brandList === luxuryBrands ? 500 : (brandList === streetwearBrands ? 100 : 200);
        const priceVariation = brandList === luxuryBrands ? 1000 : (brandList === streetwearBrands ? 100 : 300);
        const price = basePrice + Math.floor(Math.random() * priceVariation);
        
        placeholderRecommendations.push({
          id: 40000 + i,
          name: `${brand} ${keyword.charAt(0).toUpperCase() + keyword.slice(1)} in ${mainColor}`,
          brand: brand,
          price: `$${price}`,
          description: `${brand} ${keyword} in ${mainColor}. This ${categories.join(' and ')} piece is available at ${retailer}.`,
          imageUrl: `https://example.com/placeholder-${keyword}.jpg`,
          productUrl: `https://www.shopstyle.com/browse?fts=${encodeURIComponent(`${brand} ${keyword}`)}`,
          tags: [keyword, ...categories, brand.toLowerCase()],
          colors: [mainColor],
          sizes: ['XS', 'S', 'M', 'L', 'XL'],
          relevanceScore: 5, // Base relevance score
          matchingTags: [`keyword:${keyword}`],
          source: this.name
        });
      }
      
      return placeholderRecommendations;
      
    } catch (error) {
      console.error(`[ShopStyleSource] Error fetching ShopStyle products:`, error);
      return [];
    }
  }
}