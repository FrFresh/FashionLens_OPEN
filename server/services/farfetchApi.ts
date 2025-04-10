import fetch from 'node-fetch';

// Define the FarfetchAPI response structure
interface FarfetchApiResponse {
  items: FarfetchProduct[];
  [key: string]: any;
}

interface FarfetchProduct {
  id: number;
  name: string;
  brand: string;
  price: {
    value: number;
    currency: string;
  };
  images: {
    url: string;
  }[];
  description?: string;
  colors?: string[];
  sizes?: string[];
  tags?: string[];
}

export interface ProductRecommendation {
  id: number;
  name: string;
  brand: string;
  price: string;
  description: string;
  imageUrl: string; // Primary image URL - must be full, absolute URL
  productUrl?: string; // URL to the product page on the retailer's website
  backupImageUrl?: string; // Backup image URL if primary fails
  backupImageUrls?: string[]; // Array of backup image URLs to try sequentially
  tags?: string[];
  colors?: string[];
  sizes?: string[];
  // Additional fields for enhanced recommendation logic
  relevanceScore?: number;
  matchingTags?: string[];
  source?: string; // Source platform (SSENSE, Zalando, etc.)
}

/**
 * Get product recommendations from Farfetch API based on style analysis
 * @param colors - Dominant colors from style analysis
 * @param styles - Style categories from style analysis
 * @param gender - The detected gender from the image (male, female, or ambiguous)
 * @param styleKeywords - Specific style keywords extracted from the analysis text
 * @returns Array of product recommendations
 */
export async function getFarfetchRecommendations(
  colors: string[],
  styles: string[],
  gender: string = "ambiguous",
  styleKeywords: string[] = []
): Promise<ProductRecommendation[]> {
  try {
    // Use the Apify dataset URL with query parameters based on keywords and styles
    let apiUrl = 'https://api.apify.com/v2/datasets/G5LLLUpwKDFqgCkAG/items?format=json';
    
    // If we have styleKeywords, use them to construct a more specific query
    // This ensures each analysis gets fresh results based on the extracted keywords
    if (styleKeywords.length > 0 || styles.length > 0) {
      console.log("Building dynamic query for Farfetch dataset based on extracted keywords and styles");
      
      // Combine all search terms (prioritize keywords as they're more specific)
      const searchTerms = [...styleKeywords, ...styles].filter(Boolean);
      
      // Use the most specific 2-3 terms to avoid overly restrictive queries
      const queryTerms = searchTerms.slice(0, 3);
      
      if (queryTerms.length > 0) {
        // Create a filter query parameter 
        const filterQuery = `&filter={"$or":[${queryTerms.map(term => 
          `{"name":{"$regex":"${term}","$options":"i"}},` +
          `{"description":{"$regex":"${term}","$options":"i"}}`
        ).join(',')}]}`;
        
        apiUrl += filterQuery;
        console.log(`Using dynamic query URL: ${apiUrl.substring(0, 100)}...`);
      }
    }
    
    console.log(`Fetching fashion products from Farfetch dataset with dynamic query`);
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    // Parse the response - it's an array of products
    const products = await response.json() as any[];
    
    if (!Array.isArray(products)) {
      console.error('Unexpected API response format - expected array');
      return [];
    }
    
    console.log(`Found ${products.length} products in dataset`);
    
    // Log the structure of the first product to understand the data format
    if (products.length > 0) {
      console.log('First product sample structure:', JSON.stringify(products[0]).substring(0, 500) + '...');
    }
    
    // Normalize style keywords for matching (lowercase)
    const normalizedStyles = styles.map(style => style.toLowerCase());
    
    // Define gender-specific clothing items for filtering
    const femaleItems = ['dress', 'skirt', 'blouse', 'gown', 'heels', 'bikini', 'bra', 'women', 'womens', 'woman'];
    const maleItems = ['men', 'mens', 'man', 'tuxedo', 'tie', 'boxers'];
    
    // Extract gender from the URL or description
    const determineGender = (item: any): string => {
      // Check URL first (most reliable indicator)
      const url = item.source?.crawlUrl || item.source?.canonicalUrl || '';
      if (url.toLowerCase().includes('/women/')) return 'female';
      if (url.toLowerCase().includes('/men/')) return 'male';
      
      // Check title and description
      const text = `${item.title || ''} ${item.name || ''} ${item.description || ''}`.toLowerCase();
      
      // Check for female-specific terms
      if (femaleItems.some(term => text.includes(term))) return 'female';
      
      // Check for male-specific terms
      if (maleItems.some(term => text.includes(term))) return 'male';
      
      // If we couldn't determine, return ambiguous
      return 'ambiguous';
    };
    
    // Add product tags from the dataset or extract from product details
    const productsWithTags = products.map((item, index) => {
      // Extract existing tags or create from item properties
      let itemTags = item.tags || [];
      
      // If no tags, try to create some from product properties
      if (!itemTags.length) {
        // Extract material and type information from name or description
        const text = `${item.name || ''} ${item.description || ''} ${item.category || ''} ${item.extraInfo?.color || ''}`.toLowerCase();
        
        // Check for matches with common clothing materials and types
        const materials = ['cotton', 'silk', 'linen', 'wool', 'denim', 'leather', 'suede', 'velvet', 'satin', 'polyester'];
        const clothingTypes = ['dress', 'shirt', 'blouse', 'pants', 'trousers', 'jacket', 'coat', 'skirt', 
                              'sweater', 'jeans', 'shorts', 't-shirt', 'tee', 'suit', 'blazer', 'cardigan'];
        
        // Extract colors from extraInfo or name
        const colors = [item.extraInfo?.color, item.extraInfo?.mainColor].filter(Boolean);
        
        // Add material tags if they appear in the text
        const extractedMaterials = materials.filter(material => text.includes(material));
        
        // Add clothing type tags if they appear in the text
        const extractedTypes = clothingTypes.filter(type => text.includes(type));
        
        // Combine all extracted information as tags
        itemTags = [...extractedMaterials, ...extractedTypes, ...colors].filter(Boolean);
      }
      
      // Add any styles that might be relevant based on description matching
      const text = `${item.name || ''} ${item.description || ''}`.toLowerCase();
      const matchingStyles = normalizedStyles.filter(style => 
        text.includes(style) || text.includes(style.replace(' ', ''))
      );
      
      if (matchingStyles.length > 0) {
        itemTags = [...itemTags, ...matchingStyles];
      }
      
      // Remove duplicates and normalize
      const uniqueTags = Array.from(new Set(itemTags.map((tag: string | any) => String(tag).toLowerCase())));
      
      // Determine gender of the item
      const itemGender = determineGender(item);
      
      return {
        ...item,
        generatedTags: uniqueTags,
        gender: itemGender
      };
    });
    
    // Calculate relevance score for each product using both styles and specific keywords
    const productsWithRelevance = productsWithTags.map(item => {
      // Get text content to search through
      const itemText = `${item.name || ''} ${item.description || ''}`.toLowerCase();
      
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
    
    // Filter products to include those with either matching tags or keywords
    let relevantProducts = productsWithRelevance.filter(item => item.relevanceScore > 0);
    
    // Apply gender filtering if requested (not ambiguous)
    if (gender !== 'ambiguous') {
      console.log(`Filtering Farfetch products by gender: ${gender}`);
      
      // Filter by gender, but also keep ambiguous items as they're gender-neutral
      relevantProducts = relevantProducts.filter(item => 
        item.gender === gender || item.gender === 'ambiguous'
      );
      
      console.log(`After gender filtering: ${relevantProducts.length} products remain`);
    }
    
    // If no products match tags or gender, fall back to all products (without gender filtering)
    const productsToUse = relevantProducts.length > 0 ? relevantProducts : productsWithRelevance;
    
    // Sort by relevance score (descending)
    const sortedProducts = productsToUse.sort((a, b) => b.relevanceScore - a.relevanceScore);
    
    // Take the top 3 products
    const selectedProducts = sortedProducts.slice(0, 3);
    
    console.log(`Selected ${selectedProducts.length} most relevant products from Farfetch dataset`);
    
    // Transform the dataset products into our product recommendation format
    const recommendations: ProductRecommendation[] = selectedProducts.map((item, index) => {
      // Extract product URL from various possible fields in the data
      let productUrl = '';
      
      // Check different possible URL fields in the dataset
      if (item.url) {
        productUrl = item.url;
      } else if (item.productUrl) {
        productUrl = item.productUrl;
      } else if (item.source && (item.source.crawlUrl || item.source.canonicalUrl)) {
        productUrl = item.source.crawlUrl || item.source.canonicalUrl;
      } else if (item.pdpUrl) {
        productUrl = item.pdpUrl;
      } else {
        // If no URL is found, construct a fallback URL to Farfetch search
        // This ensures users can at least see similar products
        const encodedProductName = encodeURIComponent(item.name || 'fashion');
        productUrl = `https://www.farfetch.com/shopping/search?q=${encodedProductName}`;
      }
      
      // Get the image URL from the item, checking various possible fields
      let imageUrl = '';
      if (item.imageUrl) {
        imageUrl = item.imageUrl;
      } else if (item.image) {
        imageUrl = item.image;
      } else if (item.images && item.images.length > 0) {
        // If we have an array of images, use the first one
        if (typeof item.images[0] === 'string') {
          imageUrl = item.images[0];
        } else if (typeof item.images[0] === 'object' && item.images[0].url) {
          imageUrl = item.images[0].url;
        }
      }
      
      // Create array of backup image URLs if available
      const backupImageUrls: string[] = [];
      if (item.images && item.images.length > 1) {
        // Add additional images as backups
        for (let i = 1; i < Math.min(item.images.length, 3); i++) {
          const imgSrc = typeof item.images[i] === 'string' 
            ? item.images[i] 
            : (item.images[i].url || '');
          
          if (imgSrc && imgSrc !== imageUrl) {
            backupImageUrls.push(imgSrc);
          }
        }
      }
      
      return {
        id: item.id || index + 1,
        name: item.name || 'Fashion Item',
        brand: item.brand || item.brandName || 'Luxury Brand',
        price: typeof item.price === 'object' ? 
          `$${item.price.current || item.price.value || '299.99'}` : 
          (typeof item.price === 'string' ? item.price : '$299.99'),
        description: item.description || 'Stylish fashion item perfectly matching your aesthetic.',
        imageUrl: imageUrl,
        backupImageUrls: backupImageUrls.length > 0 ? backupImageUrls : undefined,
        productUrl: productUrl,
        tags: item.matchingTags && item.matchingTags.length > 0 ? item.matchingTags : styles,
        colors: colors,
        sizes: item.sizes || ['S', 'M', 'L'],
        // Include relevance data in the recommendation
        relevanceScore: item.relevanceScore || 0,
        matchingTags: item.matchingTags || [],
        source: 'Farfetch'
      };
    });
    
    console.log(`Found ${recommendations.length} product recommendations from Apify dataset`);
    return recommendations;
    
  } catch (error: any) {
    console.error('Error fetching recommendations from Apify dataset:', error.message);
    return [];
  }
}