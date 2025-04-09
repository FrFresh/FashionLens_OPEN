import fetch from 'node-fetch';
import { ProductRecommendation } from './farfetchApi';

/**
 * Get product recommendations from ASOS API based on style analysis
 * @param colors - Dominant colors from style analysis
 * @param styles - Style categories from style analysis
 * @returns Array of product recommendations
 */
export async function getAsosRecommendations(
  colors: string[],
  styles: string[],
  gender: string = "ambiguous" // Add gender parameter with default 'ambiguous'
): Promise<ProductRecommendation[]> {
  try {
    console.log(`Attempting to fetch product recommendations from ASOS Apify dataset`);
    
    // Input validation for better error handling
    if (!colors || colors.length === 0) {
      console.warn("No colors provided for ASOS recommendations");
    }
    
    if (!styles || styles.length === 0) {
      console.warn("No style categories provided for ASOS recommendations");
    }
    
    // Use the specified Apify dataset URL
    const apiUrl = 'https://api.apify.com/v2/datasets/8d0RcXsaZTPb9iGnv/items?format=json';
    
    console.log(`Fetching ASOS products from Apify dataset`);
    const response = await fetch(apiUrl, { 
      // Add timeout to avoid hanging requests
      signal: AbortSignal.timeout(10000) 
    }).catch(err => {
      console.error(`Network error fetching ASOS dataset: ${err.message}`);
      throw new Error(`Failed to connect to ASOS Apify dataset: ${err.message}`);
    });
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => "Could not read error response");
      console.error(`ASOS API error (${response.status}): ${errorText}`);
      throw new Error(`ASOS API error: ${response.status} ${response.statusText}`);
    }
    
    // Parse the response - should be an array of products
    const products = await response.json().catch(err => {
      console.error(`Error parsing ASOS API response: ${err.message}`);
      throw new Error(`Invalid JSON response from ASOS API: ${err.message}`);
    }) as any[];
    
    if (!Array.isArray(products)) {
      console.error('Unexpected ASOS dataset response format - expected array but received:', 
        typeof products, products ? Object.keys(products).length : 0, 'properties');
      return [];
    }
    
    console.log(`Found ${products.length} products in ASOS dataset`);
    
    // Log sample structure to understand the data format
    if (products.length > 0) {
      console.log('First ASOS product sample structure:', JSON.stringify(products[0]).substring(0, 500) + '...');
    } else {
      console.warn('ASOS dataset is empty - no products found');
      return [];
    }
    
    // Normalize style keywords for matching (lowercase)
    const normalizedStyles = styles.map(style => style.toLowerCase());
    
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
      console.log(`Filtering ASOS products by gender: ${gender}`);
      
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
    
    console.log(`Selected ${selectedProducts.length} most relevant products from ASOS dataset`);
    
    // Transform the dataset products into our product recommendation format
    const recommendations: ProductRecommendation[] = selectedProducts.map((item, index) => ({
      id: item.id || index + 100001, // Use a different ID range from Farfetch products
      name: item.name || 'ASOS Fashion Item',
      brand: item.brandName || item.brand || 'ASOS',
      price: typeof item.price === 'object' 
        ? `$${item.price.current || item.price.value || '99.99'}` 
        : (typeof item.price === 'string' ? item.price : '$99.99'),
      description: item.description || `${item.name} - ${item.productType?.name || 'Fashion item'}`,
      imageUrl: item.imageUrl || (item.images && item.images.length > 0 ? item.images[0].url : ''),
      tags: item.matchingTags && item.matchingTags.length > 0 ? item.matchingTags : styles,
      colors: colors,
      sizes: item.sizes || ['XS', 'S', 'M', 'L', 'XL'],
    }));
    
    console.log(`Found ${recommendations.length} product recommendations from ASOS dataset`);
    return recommendations;
    
  } catch (error: any) {
    console.error('Error fetching recommendations from ASOS dataset:', error.message);
    return [];
  }
}