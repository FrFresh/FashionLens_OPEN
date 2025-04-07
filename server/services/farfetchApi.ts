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
    // Use the first color and style as primary search terms
    const primaryColor = colors.length > 0 ? colors[0] : '';
    const primaryStyle = styles.length > 0 ? styles[0] : '';
    
    // Use additional colors and styles as secondary terms
    const secondaryColor = colors.length > 1 ? colors[1] : primaryColor;
    const secondaryStyle = styles.length > 1 ? styles[1] : primaryStyle;
    
    // Construct the API URL with query parameters
    const apiUrl = 'https://apify.farfetch.com/api/products';
    
    // Set up request headers with API key
    const headers = {
      'Content-Type': 'application/json',
      'X-API-KEY': process.env.FARFETCH_API_KEY || '',
    };
    
    // Construct query parameters for the API request
    const queryParams = new URLSearchParams({
      color: primaryColor,
      category: primaryStyle,
      limit: '3', // Request 3 products
    });
    
    // Make the API request
    console.log(`Fetching products from Farfetch API: ${apiUrl}?${queryParams}`);
    const response = await fetch(`${apiUrl}?${queryParams}`, {
      method: 'GET',
      headers,
    });
    
    if (!response.ok) {
      throw new Error(`Farfetch API error: ${response.status} ${response.statusText}`);
    }
    
    // Parse the response with explicit any to handle the unknown response format
    // We'll properly validate the structure before using it
    const data = await response.json() as any;
    
    if (!data.items || !Array.isArray(data.items)) {
      console.error('Unexpected Farfetch API response format:', data);
      return [];
    }
    
    // Transform the API response into our product recommendation format
    const recommendations: ProductRecommendation[] = data.items.map((item: FarfetchProduct) => ({
      id: item.id,
      name: item.name || 'Unknown Product',
      brand: item.brand || 'Unknown Brand',
      price: item.price ? `$${item.price.value.toFixed(2)} ${item.price.currency}` : 'Price unavailable',
      description: item.description || 'No description available',
      imageUrl: item.images && item.images.length > 0 ? item.images[0].url : '',
      tags: styles,
      colors: colors,
      sizes: item.sizes,
    }));
    
    console.log(`Found ${recommendations.length} product recommendations from Farfetch API`);
    return recommendations;
    
  } catch (error: any) {
    console.error('Error fetching recommendations from Farfetch API:', error.message);
    return [];
  }
}