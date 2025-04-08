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
  styles: string[]
): Promise<ProductRecommendation[]> {
  try {
    // Use the Apify dataset URL directly
    const apiUrl = 'https://api.apify.com/v2/datasets/G5LLLUpwKDFqgCkAG/items?format=json';
    
    console.log(`Fetching fashion products from Apify dataset`);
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
    
    console.log(`Found ${products.length} products in dataset, selecting first 3`);
    
    // Log the structure of the first product to understand the data format
    if (products.length > 0) {
      console.log('First product sample structure:', JSON.stringify(products[0]));
    }
    
    // Take just the first 3 products from the dataset
    const selectedProducts = products.slice(0, 3);
    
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
      tags: styles,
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