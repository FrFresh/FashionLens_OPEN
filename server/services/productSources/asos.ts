import fetch from 'node-fetch';
import { ProductRecommendation, ProductSource, ProductSourceOptions } from './types';

/**
 * ASOS product source implementation
 * Fetches products from ASOS dataset
 */
export class AsosSource implements ProductSource {
  name = 'asos';
  baseUrl = 'https://api.apify.com/v2/datasets/8d0RcXsaZTPb9iGnv/items?format=json';
  webBaseUrl = 'https://www.asos.com';
  maxResults = 3;
  
  constructor(options?: ProductSourceOptions) {
    if (options?.baseUrl) this.baseUrl = options.baseUrl;
    if (options?.maxResults) this.maxResults = options.maxResults;
  }
  
  /**
   * Check if ASOS dataset is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      // Simple HEAD request to check if ASOS dataset is available
      // Set a timeout for the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(this.baseUrl, {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      return response.ok;
    } catch (error) {
      console.error(`[AsosSource] Dataset availability check failed:`, error);
      return false;
    }
  }
  
  /**
   * Construct ASOS web URL based on gender and category
   * Standard ASOS URLs are:
   * - https://www.asos.com/men/ 
   * - https://www.asos.com/women/
   */
  private constructAsosWebUrl(gender: string, category?: string): string {
    // Map to standard ASOS URL structure
    let genderSegment = '';
    if (gender === 'men' || gender === 'male') {
      genderSegment = 'men';
    } else if (gender === 'women' || gender === 'female') {
      genderSegment = 'women';
    } else {
      // For unisex/auto, alternate between men and women or check for gender-specific items
      genderSegment = Math.random() > 0.5 ? 'men' : 'women';
    }

    let url = `${this.webBaseUrl}/${genderSegment}`;
    
    // Add category if specified
    if (category) {
      // Normalize category for URL
      const normalizedCategory = category.toLowerCase().replace(/\s+/g, '-');
      url += `/${normalizedCategory}`;
    }
    
    console.log(`[AsosSource] Constructed web URL: ${url}`);
    return url;
  }

  /**
   * Construct ASOS dataset URL with filters based on search parameters
   */
  private constructAsosUrl(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): string {
    let apiUrl = this.baseUrl;
    
    // If we have styleKeywords, use them to construct a more specific query
    // This ensures each analysis gets fresh results based on the extracted keywords
    if (styleKeywords.length > 0 || styleCategories.length > 0) {
      console.log("[AsosSource] Building dynamic query for ASOS dataset based on extracted keywords and styles");
      
      // Combine all search terms (prioritize keywords as they're more specific)
      const searchTerms = [...styleKeywords, ...styleCategories].filter(Boolean);
      
      // Use the most specific 2-3 terms to avoid overly restrictive queries
      const queryTerms = searchTerms.slice(0, 3);
      
      if (queryTerms.length > 0) {
        // Create a filter query parameter
        const filterQuery = `&filter={"$or":[${queryTerms.map(term => 
          `{"name":{"$regex":"${term}","$options":"i"}},` +
          `{"productType.name":{"$regex":"${term}","$options":"i"}}`
        ).join(',')}]}`;
        
        apiUrl += filterQuery;
        console.log(`[AsosSource] Using dynamic query URL: ${apiUrl.substring(0, 100)}...`);
      }
    }
    
    return apiUrl;
  }
  
  /**
   * Fetch products from ASOS dataset based on style analysis
   */
  async fetchProducts(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): Promise<ProductRecommendation[]> {
    try {
      console.log(`[AsosSource] Fetching ASOS products from dataset`);
      
      // Construct the dataset URL with filters
      const apiUrl = this.constructAsosUrl(styleKeywords, styleCategories, colors, gender);
      
      console.log(`[AsosSource] Fetching ASOS products from dataset with dynamic query`);
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        throw new Error(`ASOS dataset request failed: ${response.status} ${response.statusText}`);
      }
      
      // Parse the response - should be an array of products
      const products = await response.json() as any[];
      
      if (!Array.isArray(products)) {
        console.error('[AsosSource] Unexpected dataset response format - expected array');
        return [];
      }
      
      console.log(`[AsosSource] Found ${products.length} products in ASOS dataset`);
      
      // Log sample structure to understand the data format
      if (products.length > 0) {
        console.log('[AsosSource] First ASOS product sample structure:', JSON.stringify(products[0]).substring(0, 500) + '...');
      }
      
      // Normalize style keywords for matching (lowercase)
      const normalizedStyles = styleCategories.map(style => style.toLowerCase());
      
      // Add product tags from the dataset or extract from product details
      const productsWithTags = products.map((item, index) => {
        // Get product type name if available 
        const productType = item.productType?.name || '';
        
        // Extract existing categories, product type, and gender
        let itemTags = [
          item.brandName || 'ASOS',
          item.gender || '',
          productType
        ].filter(Boolean);
        
        // Extract information from name and description
        const text = `${item.name || ''} ${item.productType?.name || ''} ${item.gender || ''}`.toLowerCase();
        
        // Check for matches with common clothing materials and types
        const materials = ['cotton', 'silk', 'linen', 'wool', 'denim', 'leather', 'suede', 'velvet', 'satin', 'polyester'];
        const clothingTypes = ['dress', 'shirt', 'blouse', 'pants', 'trousers', 'jacket', 'coat', 'skirt', 
                              'sweater', 'jeans', 'shorts', 't-shirt', 'tee', 'suit', 'blazer', 'cardigan'];
        
        // Extract color information if available
        const colorInfo = item.variants && item.variants.length > 0 
          ? item.variants[0].colour 
          : '';
        
        if (colorInfo) {
          itemTags.push(colorInfo);
        }
        
        // Add material tags if they appear in the text
        const extractedMaterials = materials.filter(material => text.includes(material));
        
        // Add clothing type tags if they appear in the text or are the product type
        const extractedTypes = clothingTypes.filter(type => 
          text.includes(type) || (productType && productType.toLowerCase().includes(type))
        );
        
        // Add any direct style matches from the product name
        const matchingStyles = normalizedStyles.filter(style => 
          text.includes(style) || text.includes(style.replace(' ', ''))
        );
        
        // Combine all extracted information as tags
        itemTags = [...itemTags, ...extractedMaterials, ...extractedTypes, ...matchingStyles];
        
        // Remove duplicates and normalize
        const uniqueTags = Array.from(new Set(itemTags.map((tag: string | any) => String(tag).toLowerCase())));
        
        // Map ASOS gender value to our standard format
        let itemGender = 'ambiguous';
        
        if (item.gender) {
          // ASOS typically has explicit gender field
          const normalizedGender = item.gender.toLowerCase();
          if (normalizedGender === 'women' || normalizedGender === 'woman') {
            itemGender = 'female';
          } else if (normalizedGender === 'men' || normalizedGender === 'man') {
            itemGender = 'male';
          }
        }
        
        return {
          ...item,
          generatedTags: uniqueTags,
          gender: itemGender
        };
      });
      
      // Calculate relevance score for each product using both styles and specific keywords
      const productsWithRelevance = productsWithTags.map(item => {
        // Get text content to search through
        const itemText = `${item.name || ''} ${item.productType?.name || ''} ${item.description || ''}`.toLowerCase();
        
        // Count matching style tags
        const matchingTags = normalizedStyles.filter(style => 
          item.generatedTags.some((tag: string) => tag.includes(style) || style.includes(tag))
        );
        
        // Count matching specific keywords from style analysis
        let keywordMatches: string[] = [];
        if (styleKeywords.length > 0) {
          keywordMatches = styleKeywords.filter(keyword => 
            itemText.includes(keyword.toLowerCase())
          );
        }
        
        // Calculate combined relevance score (style matches + keyword matches)
        // Keywords have higher weight as they're more specific
        const relevanceScore = matchingTags.length + (keywordMatches.length * 2);
        
        // Track all matching terms
        const allMatches = [...matchingTags, ...keywordMatches];
        
        return {
          ...item,
          relevanceScore,
          matchingTags: allMatches,
          keywordMatches
        };
      });
      
      // Filter products to only include those with at least one matching tag
      let relevantProducts = productsWithRelevance.filter(item => item.relevanceScore > 0);
      
      // Apply gender filtering if requested (not auto-detect)
      if (gender !== 'auto') {
        console.log(`[AsosSource] Filtering ASOS products by gender: ${gender}`);
        
        // Map website gender filter options to item.gender values
        let genderFilter: string;
        if (gender === 'men') genderFilter = 'Men';
        else if (gender === 'women') genderFilter = 'Women';
        else genderFilter = 'Unisex'; // for unisex option
        
        // Filter by specified gender, include unisex items for both men's and women's filters
        relevantProducts = relevantProducts.filter(item => {
          const itemGender = (item.gender || '').trim();
          
          // Check for unisex products - should be shown for all filters
          if (itemGender === 'Unisex' || !itemGender) return true;
          
          // For unisex filter, show all products
          if (gender === 'unisex') return true;
          
          // Otherwise, match the specific gender
          return itemGender === genderFilter;
        });
        
        console.log(`[AsosSource] After gender filtering: ${relevantProducts.length} products remain`);
      }
      
      // If no products match tags or gender, fall back to all products (without gender filtering)
      const productsToUse = relevantProducts.length > 0 ? relevantProducts : productsWithRelevance;
      
      // Sort by relevance score (descending)
      const sortedProducts = productsToUse.sort((a, b) => b.relevanceScore - a.relevanceScore);
      
      // Take the top N products
      const selectedProducts = sortedProducts.slice(0, this.maxResults);
      
      console.log(`[AsosSource] Selected ${selectedProducts.length} most relevant products from ASOS dataset`);
      
      // Transform the dataset products into our standard product recommendation format
      const recommendations: ProductRecommendation[] = selectedProducts.map((item, index) => ({
        id: item.id || index + 100001, // Use a different ID range
        name: item.name || 'ASOS Fashion Item',
        brand: item.brandName || item.brand || 'ASOS',
        price: typeof item.price === 'object' 
          ? `$${item.price.current || item.price.value || '99.99'}` 
          : (typeof item.price === 'string' ? item.price : '$99.99'),
        description: item.description || `${item.name} - ${item.productType?.name || 'Fashion item'}`,
        imageUrl: item.imageUrl || (item.images && item.images.length > 0 ? item.images[0].url : ''),
        productUrl: item.url || (() => {
          // Determine product category from item data
          const productType = item.productType?.name || '';
          let category = 'clothing';
          
          // Map common categories to URL-friendly paths
          if (productType.toLowerCase().includes('shoes') || productType.toLowerCase().includes('footwear')) {
            category = 'shoes';
          } else if (productType.toLowerCase().includes('accessory') || productType.toLowerCase().includes('jewelry')) {
            category = 'accessories';
          }
          
          // If we have a real product ID, create a item-specific URL
          if (item.id) {
            return `${this.constructAsosWebUrl(gender)}/prd/${item.id}`;
          }
          
          // Otherwise, link to a category page that matches the gender
          return this.constructAsosWebUrl(gender, category);
        })(),
        tags: item.matchingTags && item.matchingTags.length > 0 ? item.matchingTags : styleCategories,
        colors: colors,
        sizes: item.sizes || ['XS', 'S', 'M', 'L', 'XL'],
        // Include gender in the recommendation
        gender: item.gender || 'ambiguous',
        // Include relevance data in the recommendation
        relevanceScore: item.relevanceScore || 0,
        matchingTags: item.matchingTags || [],
        source: this.name
      }));
      
      console.log(`[AsosSource] Found ${recommendations.length} product recommendations from ASOS dataset`);
      return recommendations;
      
    } catch (error: any) {
      console.error('[AsosSource] Error fetching recommendations from ASOS dataset:', error.message);
      return [];
    }
  }
}