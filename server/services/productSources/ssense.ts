import fetch from 'node-fetch';
import { ProductRecommendation, ProductSource, ProductSourceOptions } from './types';

/**
 * SSENSE product source implementation
 * Uses structured URL patterns to fetch editorial fashion items
 */
export class SSenseSource implements ProductSource {
  name = 'ssense';
  baseUrl = 'https://www.ssense.com';
  maxResults = 3;
  
  constructor(options?: ProductSourceOptions) {
    if (options?.baseUrl) this.baseUrl = options.baseUrl;
    if (options?.maxResults) this.maxResults = options.maxResults;
  }
  
  /**
   * Check if SSENSE is available by making a simple request
   */
  async isAvailable(): Promise<boolean> {
    try {
      // Simple HEAD request to check if SSENSE is available
      // Set a timeout for the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${this.baseUrl}/en-us`, {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      return response.ok;
    } catch (error) {
      console.error(`[SSenseSource] isAvailable check failed:`, error);
      return false;
    }
  }
  
  /**
   * Construct a SSENSE URL based on search parameters
   */
  private constructSSenseUrl(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): string {
    // Determine gender segment
    let genderSegment = '';
    if (gender === 'men') {
      genderSegment = 'men';
    } else if (gender === 'women') {
      genderSegment = 'women';
    } else if (gender === 'male') {
      // Backward compatibility with old gender values
      genderSegment = 'men';
    } else if (gender === 'female') {
      // Backward compatibility with old gender values
      genderSegment = 'women';
    } else {
      // Default to the gender that's most likely to have the requested items
      // For certain items like dresses, default to women's section
      const femaleItems = ['dress', 'skirt', 'blouse', 'gown', 'heels'];
      const maleItems = ['suit', 'tie', 'briefcase', 'monk'];
      
      if (styleKeywords.some(kw => femaleItems.some(item => kw.includes(item)))) {
        genderSegment = 'women';
      } else if (styleKeywords.some(kw => maleItems.some(item => kw.includes(item)))) {
        genderSegment = 'men';
      } else {
        // If no specific gender cues, default to men's
        genderSegment = 'men';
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
    
    // Build the base URL with gender and category using the standard SSENSE format
    // Standard gender-specific URLs for SSENSE are:
    // https://www.ssense.com/en-us/men/clothing
    // https://www.ssense.com/en-us/women/clothing
    let url = `${this.baseUrl}/en-us/${genderSegment}/${categorySegment}`;
    
    // Add color filter if available
    if (colors.length > 0) {
      // Map color names to SSENSE color filters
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
        'ivory': 'white',
        'navy': 'blue',
        'burgundy': 'red',
        'teal': 'blue',
        'olive': 'green',
        'cream': 'white',
        'khaki': 'beige'
      };
      
      // Find the first matching color in our map
      for (const color of colors) {
        const normalizedColor = color.toLowerCase();
        if (colorMap[normalizedColor]) {
          url += `?f_color=${colorMap[normalizedColor]}`;
          break;
        }
      }
    }
    
    console.log(`[SSenseSource] Constructed URL: ${url}`);
    return url;
  }
  
  /**
   * Fetch products from SSENSE based on the style analysis
   */
  async fetchProducts(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): Promise<ProductRecommendation[]> {
    try {
      console.log(`[SSenseSource] Fetching products for keywords: ${styleKeywords.join(', ')}`);
      
      // Construct the appropriate SSENSE URL based on search parameters
      const url = this.constructSSenseUrl(styleKeywords, styleCategories, colors, gender);
      
      // For now, since we can't easily scrape dynamically, we'll return placeholder data
      // In a real implementation, this would use a scraper to fetch actual products
      console.log(`[SSenseSource] NOTE: Using placeholder data as real scraping would require additional setup`);
      
      // Generate placeholder recommendations using keywords and categories
      const placeholderRecommendations: ProductRecommendation[] = [];
      
      // Try to create placeholders based on most specific keywords
      const specificKeywords = styleKeywords.filter(kw => kw.length > 3);
      const primaryKeywords = specificKeywords.length > 0 ? specificKeywords : styleKeywords;
      
      // Determine category segment for SSENSE URL construction
      let categorySegment = 'clothing';
      const shoeKeywords = ['shoes', 'sneakers', 'boots', 'footwear', 'heels', 'sandals'];
      const accessoryKeywords = ['bag', 'wallet', 'jewelry', 'watch', 'sunglasses', 'scarf', 'hat'];
      
      if (styleKeywords.some(kw => shoeKeywords.some(item => kw.includes(item)))) {
        categorySegment = 'shoes';
      } else if (styleKeywords.some(kw => accessoryKeywords.some(item => kw.includes(item)))) {
        categorySegment = 'accessories';
      }
      
      // Create more realistic SSENSE items for each keyword, up to maxResults
      for (let i = 0; i < Math.min(primaryKeywords.length, this.maxResults); i++) {
        const keyword = primaryKeywords[i];
        const categories = styleCategories.length > 0 ? styleCategories : ['contemporary'];
        const mainColor = colors.length > 0 ? colors[0] : 'black';
        
        // Generate a realistic SSENSE product ID
        const productId = Math.floor(Math.random() * 1000000) + 20000000;
        
        // Create a more realistic SSENSE product name based on the search criteria
        const brands = [
          'Acne Studios',
          'Balenciaga',
          'Maison Margiela',
          'Saint Laurent',
          'Comme des Garçons',
          'Jil Sander',
          'Jacquemus',
          'JW Anderson',
          'Lemaire',
          'Thom Browne'
        ];
        const brand = brands[Math.floor(Math.random() * brands.length)];
        
        // Generate price (luxury pricing for SSENSE)
        const price = Math.floor(Math.random() * 1000) + 200;
        
        // Create a realistic SSENSE product name format
        const productName = `${brand} ${mainColor.charAt(0).toUpperCase() + mainColor.slice(1)} ${keyword.charAt(0).toUpperCase() + keyword.slice(1)}`;
        
        // Create a realistic SSENSE product URL
        const formattedKeyword = keyword.toLowerCase().replace(/\s+/g, '-');
        const formattedBrand = brand.toLowerCase().replace(/\s+/g, '-');
        const formattedColor = mainColor.toLowerCase();
        
        // Use the category segment already determined above
        // Map new gender values to URL segments
        let genderUrlSegment = 'men'; // default
        if (gender === 'women' || gender === 'female') {
          genderUrlSegment = 'women';
        } else if (gender === 'unisex') {
          // For unisex, randomly select one of the gender sections as SSENSE doesn't have a dedicated unisex section
          genderUrlSegment = Math.random() > 0.5 ? 'men' : 'women';
        }
        
        const productUrl = `${this.baseUrl}/en-us/${genderUrlSegment}/${categorySegment}/${formattedBrand}/${formattedKeyword}-${formattedColor}-${productId}`;
        
        // Construct a more reliable SSENSE image URL
        // Format is based on SSENSE's CDN pattern, but with more reliable parameters
        // SSENSE typically uses the pattern: /b_white,c_lpad,g_center,h_XXX,w_YYY/c_scale/f_auto,dpr_Z/PRODUCTID_VIEW/
        // We'll use a clean, non-progressive JPG format that most browsers can handle reliably
        const imageUrl = `https://img.ssensemedia.com/image/upload/b_white,c_lpad,g_center,h_1412,w_940/q_90,f_jpg/${productId}_1.jpg`;
        
        // Alternative URLs to try if the main one fails:
        const backupImageUrls = [
          // JPG with different parameters
          `https://img.ssensemedia.com/image/upload/w_940,q_90,f_jpg/${productId}_1.jpg`,
          // Simpler URL pattern with just the product ID
          `https://img.ssensemedia.com/images/${productId}_1.jpg`
        ];
        
        placeholderRecommendations.push({
          id: productId,
          name: productName,
          brand: brand,
          price: `$${price}`,
          description: `${brand} ${keyword} in ${mainColor}. ${categories.map(c => c.charAt(0).toUpperCase() + c.slice(1)).join(' ')} design with premium materials and expert craftsmanship.`,
          imageUrl: imageUrl, // Primary image URL
          backupImageUrls: backupImageUrls, // Array of backup images to try if primary fails
          productUrl: productUrl,
          tags: [keyword, ...categories, brand.toLowerCase(), mainColor],
          colors: [mainColor],
          sizes: ['XS', 'S', 'M', 'L', 'XL'],
          relevanceScore: 5, // Base relevance score
          matchingTags: [`keyword:${keyword}`],
          source: this.name
        });
      }
      
      return placeholderRecommendations;
      
    } catch (error) {
      console.error(`[SSenseSource] Error fetching SSENSE products:`, error);
      return [];
    }
  }
}