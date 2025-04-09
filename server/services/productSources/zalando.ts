import fetch from 'node-fetch';
import { ProductRecommendation, ProductSource, ProductSourceOptions } from './types';

/**
 * Zalando product source implementation
 * Uses public-facing filters or scraping for casual and streetwear styles
 */
export class ZalandoSource implements ProductSource {
  name = 'zalando';
  baseUrl = 'https://www.zalando.co.uk';
  maxResults = 3;
  
  constructor(options?: ProductSourceOptions) {
    if (options?.baseUrl) this.baseUrl = options.baseUrl;
    if (options?.maxResults) this.maxResults = options.maxResults;
  }
  
  /**
   * Check if Zalando is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      // Simple HEAD request to check if Zalando is available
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
      console.error(`[ZalandoSource] isAvailable check failed:`, error);
      return false;
    }
  }
  
  /**
   * Construct a Zalando URL based on search parameters
   */
  private constructZalandoUrl(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): string {
    // Determine gender segment
    let genderSegment = '';
    if (gender === 'male') {
      genderSegment = 'men';
    } else if (gender === 'female') {
      genderSegment = 'women';
    } else {
      // Default to the gender that's most likely to have the requested items
      const femaleItems = ['dress', 'skirt', 'blouse', 'gown', 'heels'];
      const maleItems = ['suit', 'tie', 'briefcase', 'monk'];
      
      if (styleKeywords.some(kw => femaleItems.some(item => kw.includes(item)))) {
        genderSegment = 'women';
      } else if (styleKeywords.some(kw => maleItems.some(item => kw.includes(item)))) {
        genderSegment = 'men';
      } else {
        // If no specific gender cues, default to women's
        genderSegment = 'women';
      }
    }
    
    // Determine category segment based on keywords
    let categorySegment = 'clothing';
    const shoeKeywords = ['shoes', 'sneakers', 'boots', 'footwear', 'heels', 'sandals'];
    const accessoryKeywords = ['bag', 'wallet', 'jewelry', 'watch', 'sunglasses', 'scarf', 'hat'];
    
    if (styleKeywords.some(kw => shoeKeywords.some(item => kw.includes(item)))) {
      categorySegment = 'shoes';
    } else if (styleKeywords.some(kw => accessoryKeywords.some(item => kw.includes(item)))) {
      categorySegment = 'accessories';
    }
    
    // Now try to find specific product category if possible
    let specificCategory = '';
    const clothingMap: Record<string, string> = {
      'jacket': 'jackets',
      'jeans': 'jeans',
      'shirt': 'shirts',
      'tshirt': 't-shirts',
      't-shirt': 't-shirts',
      'sweater': 'jumpers-cardigans',
      'sweatshirt': 'hoodies-sweatshirts',
      'hoodie': 'hoodies-sweatshirts',
      'pants': 'trousers',
      'trousers': 'trousers',
      'dress': 'dresses',
      'skirt': 'skirts',
      'blazer': 'blazers',
      'coat': 'coats',
      'top': 'tops',
      'shorts': 'shorts',
      'polo': 'polo-shirts',
      'tracksuit': 'tracksuits',
      'suit': 'suits',
      'underwear': 'underwear',
      'pyjamas': 'nightwear',
      'socks': 'socks',
      'leggings': 'leggings',
      'swimwear': 'swimwear',
      'bikini': 'swimwear',
      'activewear': 'sports-clothing'
    };
    
    // Check if any of our keywords match a specific clothing category
    for (const keyword of styleKeywords) {
      const normalizedKeyword = keyword.toLowerCase();
      if (clothingMap[normalizedKeyword]) {
        specificCategory = clothingMap[normalizedKeyword];
        break;
      }
    }
    
    // Build the base URL with gender and category
    let url = `${this.baseUrl}/${genderSegment}/${categorySegment}`;
    if (specificCategory) {
      url += `/${specificCategory}`;
    }
    
    // Add color filter if available
    if (colors.length > 0) {
      // Map color names to Zalando color filters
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
        'gray': 'grey',
        'grey': 'grey',
        'beige': 'beige',
        'silver': 'silver',
        'gold': 'gold',
        'multicolor': 'multicoloured'
      };
      
      // Find the first matching color in our map
      for (const color of colors) {
        const normalizedColor = color.toLowerCase();
        if (colorMap[normalizedColor]) {
          url += `/?filter=color_family%3A${colorMap[normalizedColor]}`;
          break;
        }
      }
    }
    
    console.log(`[ZalandoSource] Constructed URL: ${url}`);
    return url;
  }
  
  /**
   * Fetch products from Zalando based on the style analysis
   */
  async fetchProducts(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): Promise<ProductRecommendation[]> {
    try {
      console.log(`[ZalandoSource] Fetching products for keywords: ${styleKeywords.join(', ')}`);
      
      // Construct the appropriate Zalando URL based on search parameters
      const url = this.constructZalandoUrl(styleKeywords, styleCategories, colors, gender);
      
      // For now, since we can't easily scrape dynamically, we'll return placeholder data
      // In a real implementation, this would use a scraper to fetch actual products
      console.log(`[ZalandoSource] NOTE: Using placeholder data as real scraping would require additional setup`);
      
      // Generate placeholder recommendations using keywords and categories
      const placeholderRecommendations: ProductRecommendation[] = [];
      
      // Try to create placeholders based on most specific keywords
      const specificKeywords = styleKeywords.filter(kw => kw.length > 3);
      const primaryKeywords = specificKeywords.length > 0 ? specificKeywords : styleKeywords;
      
      // Create placeholders for each keyword, up to maxResults
      for (let i = 0; i < Math.min(primaryKeywords.length, this.maxResults); i++) {
        const keyword = primaryKeywords[i];
        const categories = styleCategories.length > 0 ? styleCategories : ['casual'];
        const mainColor = colors.length > 0 ? colors[0] : 'black';
        const price = Math.floor(Math.random() * 100) + 30;
        
        placeholderRecommendations.push({
          id: 20000 + i,
          name: `${keyword.charAt(0).toUpperCase() + keyword.slice(1)} - ${mainColor}`,
          brand: `Zalando Essential`,
          price: `£${price}`,
          description: `${categories[0]} ${keyword} in ${mainColor}. Perfect for everyday wear.`,
          imageUrl: `https://example.com/placeholder-${keyword}.jpg`,
          productUrl: `${url}#${keyword}`,
          tags: [keyword, ...categories],
          colors: [mainColor],
          sizes: ['XS', 'S', 'M', 'L', 'XL'],
          relevanceScore: 5, // Base relevance score
          matchingTags: [`keyword:${keyword}`],
          source: this.name
        });
      }
      
      return placeholderRecommendations;
      
    } catch (error) {
      console.error(`[ZalandoSource] Error fetching Zalando products:`, error);
      return [];
    }
  }
}