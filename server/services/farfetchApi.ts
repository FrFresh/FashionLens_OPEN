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
  imageUrl: string;
  tags?: string[];
  colors?: string[];
  sizes?: string[];
}

/**
 * Get product recommendations from Farfetch API based on style analysis
 * @param colors - Dominant colors from style analysis
 * @param styles - Style categories from style analysis
 * @returns Array of product recommendations
 */
export async function getFarfetchRecommendations(
  colors: string[],
  styles: string[],
  gender: string = "ambiguous" // Add gender parameter with default 'ambiguous'
): Promise<ProductRecommendation[]> {
  try {
    console.log("Attempting to fetch product recommendations from Farfetch Apify dataset");
    
    // Input validation for better error handling
    if (!colors || colors.length === 0) {
      console.warn("No colors provided for Farfetch recommendations");
    }
    
    if (!styles || styles.length === 0) {
      console.warn("No style categories provided for Farfetch recommendations");
    }
    
    // Use the Apify dataset URL directly
    const apiUrl = 'https://api.apify.com/v2/datasets/G5LLLUpwKDFqgCkAG/items?format=json';
    
    console.log(`Fetching fashion products from Apify dataset`);
    const response = await fetch(apiUrl, { 
      // Add timeout to avoid hanging requests
      signal: AbortSignal.timeout(10000) 
    }).catch(err => {
      console.error(`Network error fetching Farfetch dataset: ${err.message}`);
      throw new Error(`Failed to connect to Apify dataset: ${err.message}`);
    });
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => "Could not read error response");
      console.error(`Farfetch API error (${response.status}): ${errorText}`);
      throw new Error(`Farfetch API error: ${response.status} ${response.statusText}`);
    }
    
    // Parse the response - it's an array of products
    const products = await response.json().catch(err => {
      console.error(`Error parsing Farfetch API response: ${err.message}`);
      throw new Error(`Invalid JSON response from Farfetch API: ${err.message}`);
    }) as any[];
    
    if (!Array.isArray(products)) {
      console.error('Unexpected Farfetch API response format - expected array but received:', 
        typeof products, products ? Object.keys(products).length : 0, 'properties');
      return [];
    }
    
    console.log(`Found ${products.length} products in dataset`);
    
    // Log the structure of the first product to understand the data format
    if (products.length > 0) {
      console.log('First product sample structure:', JSON.stringify(products[0]).substring(0, 500) + '...');
    } else {
      console.warn('Farfetch dataset is empty - no products found');
      return [];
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
    
    // Calculate relevance score for each product
    const productsWithRelevance = productsWithTags.map(item => {
      // Count matching tags
      const matchingTags = normalizedStyles.filter(style => 
        item.generatedTags.some((tag: string) => tag.includes(style) || style.includes(tag))
      );
      
      // Calculate relevance score based on matching tags count
      const relevanceScore = matchingTags.length;
      
      return {
        ...item,
        relevanceScore,
        matchingTags
      };
    });
    
    // Filter products to only include those with at least one matching tag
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
    const recommendations: ProductRecommendation[] = selectedProducts.map((item, index) => ({
      id: item.id || index + 1,
      name: item.name || 'Fashion Item',
      brand: item.brand || 'Luxury Brand',
      price: typeof item.price === 'object' ? 
        `$${item.price.current || item.price.value || '299.99'}` : 
        (typeof item.price === 'string' ? item.price : '$299.99'),
      description: item.description || 'Stylish fashion item perfectly matching your aesthetic.',
      imageUrl: item.imageUrl || item.image || '',
      tags: item.matchingTags && item.matchingTags.length > 0 ? item.matchingTags : styles,
      colors: colors,
      sizes: item.sizes || ['S', 'M', 'L'],
    }));
    
    console.log(`Found ${recommendations.length} product recommendations from Apify dataset`);
    return recommendations;
    
  } catch (error: any) {
    console.error('Error fetching recommendations from Apify dataset:', error.message);
    return [];
  }
}