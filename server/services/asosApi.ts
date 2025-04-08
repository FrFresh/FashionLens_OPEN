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
  styles: string[]
): Promise<ProductRecommendation[]> {
  try {
    console.log(`Fetching ASOS products from Apify dataset`);
    
    // Use the specified Apify dataset URL
    const apiUrl = 'https://api.apify.com/v2/datasets/8d0RcXsaZTPb9iGnv/items?format=json';
    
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
    
    console.log(`Found ${products.length} products in ASOS dataset, selecting up to 3`);
    
    // Log sample structure to understand the data format
    if (products.length > 0) {
      console.log('First ASOS product sample structure:', JSON.stringify(products[0]).substring(0, 500) + '...');
    }
    
    // Select up to 3 products
    const selectedProducts = products.slice(0, 3);
    
    // Transform the dataset products into our product recommendation format
    const recommendations: ProductRecommendation[] = selectedProducts.map((item, index) => ({
      id: item.id || index + 100001, // Use a different ID range from Farfetch products
      name: item.name || 'ASOS Fashion Item',
      brand: item.brand || 'ASOS',
      price: typeof item.price === 'object' 
        ? `$${item.price.current || item.price.value || '99.99'}` 
        : (typeof item.price === 'string' ? item.price : '$99.99'),
      description: item.description || 'Stylish ASOS fashion item perfectly matching your style.',
      imageUrl: item.imageUrl || (item.images && item.images.length > 0 ? item.images[0].url : ''),
      tags: styles,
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