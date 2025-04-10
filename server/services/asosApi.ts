import fetch from 'node-fetch';
import { ProductRecommendation } from './farfetchApi';

/**
 * Get product recommendations from ASOS API based on style analysis
 * @param colors - Dominant colors from style analysis
 * @param styles - Style categories from style analysis
 * @param gender - The detected gender from the image (male, female, or ambiguous)
 * @param styleKeywords - Specific style keywords extracted from the analysis text
 * @returns Array of product recommendations
 */
export async function getAsosRecommendations(
  colors: string[],
  styles: string[],
  gender: string = "ambiguous",
  styleKeywords: string[] = []
): Promise<ProductRecommendation[]> {
  try {
    console.log(`Fetching ASOS products from Apify dataset`);
    
    // Use the Apify dataset URL with dynamic query parameters
    let apiUrl = 'https://api.apify.com/v2/datasets/8d0RcXsaZTPb9iGnv/items?format=json';
    
    // If we have styleKeywords, use them to construct a more specific query
    // This ensures each analysis gets fresh results based on the extracted keywords
    if (styleKeywords.length > 0 || styles.length > 0) {
      console.log("Building dynamic query for ASOS dataset based on extracted keywords and styles");
      
      // Combine all search terms (prioritize keywords as they're more specific)
      const searchTerms = [...styleKeywords, ...styles].filter(Boolean);
      
      // Use the most specific 2-3 terms to avoid overly restrictive queries
      const queryTerms = searchTerms.slice(0, 3);
      
      if (queryTerms.length > 0) {
        // Create a filter query parameter
        const filterQuery = `&filter={"$or":[${queryTerms.map(term => 
          `{"name":{"$regex":"${term}","$options":"i"}},` +
          `{"productType.name":{"$regex":"${term}","$options":"i"}}`
        ).join(',')}]}`;
        
        apiUrl += filterQuery;
        console.log(`Using dynamic query URL: ${apiUrl.substring(0, 100)}...`);
      }
    }
    
    console.log(`Fetching ASOS products from dataset with dynamic query`);
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`Apify ASOS dataset request failed: ${response.status} ${response.statusText}`);
    }
    
    // Parse the response - should be an array of products
    const products = await response.json() as any[];
    
    if (!Array.isArray(products)) {
      console.error('Unexpected ASOS dataset response format - expected array');
      return [];
    }
    
    console.log(`Found ${products.length} products in ASOS dataset`);
    
    // Log sample structure to understand the data format
    if (products.length > 0) {
      console.log('First ASOS product sample structure:', JSON.stringify(products[0]).substring(0, 500) + '...');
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
    const recommendations: ProductRecommendation[] = selectedProducts.map((item, index) => {
      // Find or construct product URL
      let productUrl = '';
      // Check for product URL in the product code
      if (item.productCode) {
        // ASOS product URLs follow a pattern with the product code
        productUrl = `https://www.asos.com/prd/${item.productCode}`;
      } else if (item.url) {
        // Direct URL from dataset if available
        productUrl = item.url;
      } else if (item.pdpUrl) {
        // Product detail page URL if available
        productUrl = item.pdpUrl;
      } else {
        // Fallback to search for the product by name
        const encodedName = encodeURIComponent(item.name || 'fashion');
        productUrl = `https://www.asos.com/search/?q=${encodedName}`;
      }
      
      // Get main image URL
      let imageUrl = '';
      if (item.imageUrl) {
        imageUrl = item.imageUrl;
      } else if (item.images && item.images.length > 0) {
        if (typeof item.images[0] === 'string') {
          imageUrl = item.images[0];
        } else if (item.images[0].url) {
          imageUrl = item.images[0].url;
        }
      }
      
      // Get backup image URLs
      const backupImageUrls: string[] = [];
      if (item.images && item.images.length > 1) {
        // Extract additional images as backups
        for (let i = 1; i < Math.min(item.images.length, 3); i++) {
          const imgSrc = typeof item.images[i] === 'string' 
            ? item.images[i] 
            : (item.images[i].url || '');
          
          if (imgSrc && imgSrc !== imageUrl) {
            backupImageUrls.push(imgSrc);
          }
        }
      }
      
      // Extract available sizes
      let sizes: string[] = [];
      if (item.variants && Array.isArray(item.variants)) {
        // Try to extract sizes from variants
        const sizeSet = new Set<string>();
        item.variants.forEach((variant: any) => {
          if (variant.size) {
            sizeSet.add(variant.size);
          }
        });
        sizes = Array.from(sizeSet);
      }
      
      return {
        id: item.id || index + 100001, // Use a different ID range from Farfetch products
        name: item.name || 'ASOS Fashion Item',
        brand: item.brandName || item.brand || 'ASOS',
        price: typeof item.price === 'object' 
          ? `$${item.price.current || item.price.value || '99.99'}` 
          : (typeof item.price === 'string' ? item.price : '$99.99'),
        description: item.description || `${item.name} - ${item.productType?.name || 'Fashion item'}`,
        imageUrl: imageUrl,
        backupImageUrls: backupImageUrls.length > 0 ? backupImageUrls : undefined,
        productUrl: productUrl,
        tags: item.matchingTags && item.matchingTags.length > 0 ? item.matchingTags : styles,
        colors: colors,
        sizes: sizes.length > 0 ? sizes : ['XS', 'S', 'M', 'L', 'XL'],
        // Include relevance data in the recommendation
        relevanceScore: item.relevanceScore || 0,
        matchingTags: item.matchingTags || [],
        source: 'ASOS'
      };
    });
    
    console.log(`Found ${recommendations.length} product recommendations from ASOS dataset`);
    return recommendations;
    
  } catch (error: any) {
    console.error('Error fetching recommendations from ASOS dataset:', error.message);
    return [];
  }
}