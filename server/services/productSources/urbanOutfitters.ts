import fetch from 'node-fetch';
import { ProductRecommendation, ProductSource } from './types';
import { 
  normalizeGender, 
  GenderPreference,
  guessGenderFromTitle 
} from '../../utils/genderFiltering';

interface RetailedUrbanOutfittersProduct {
  id: string;
  name: string;
  price: {
    current: number;
    original?: number;
    currency: string;
  };
  url: string;
  images: string[];
  description?: string;
  brand?: string;
  colors: string[];
  categories: string[];
  sizes?: string[];
  gender?: string;
  [key: string]: any;
}

interface RetailedApiResponse {
  status: string;
  data: RetailedUrbanOutfittersProduct[];
  total?: number;
  message?: string;
}

/**
 * Urban Outfitters product source using the Retailed.io API
 * Fetches real product data from Urban Outfitters
 */
export class UrbanOutfittersSource implements ProductSource {
  name = 'urbanoutfitters';
  baseUrl = 'https://app.retailed.io/api/v1/scraper/urban/outfitters';
  maxResults = 5; // Default max results to return
  apiKey: string;

  constructor() {
    this.apiKey = process.env.RETAILED_API_KEY || '';
  }

  /**
   * Check if this source is available (API key is set)
   */
  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) {
      console.log('[UrbanOutfittersSource] API key not configured, source not available');
      return false;
    }

    try {
      // Make a simple test query to verify API access
      const testUrl = `${this.baseUrl}/search?query=test&limit=1`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(testUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log('[UrbanOutfittersSource] API access confirmed, source is available');
        return true;
      } else {
        console.error(`[UrbanOutfittersSource] API test failed with status ${response.status}: ${response.statusText}`);
        return false;
      }
    } catch (error) {
      console.error('[UrbanOutfittersSource] Error checking API availability:', error);
      return false;
    }
  }

  /**
   * Build a search query URL based on search parameters
   */
  buildSearchQuery(keywords: string[], styleCategories: string[], colors: string[], gender: GenderPreference): string {
    // Convert gender to Urban Outfitters formats
    let genderFilter = '';
    if (gender === 'male') {
      genderFilter = 'mens';
    } else if (gender === 'female') {
      genderFilter = 'womens';
    }

    // Combine keywords and category terms
    const searchTerms = [...keywords, ...styleCategories];
    if (searchTerms.length === 0) {
      searchTerms.push('fashion');
    }

    // Add color terms if specified
    if (colors.length > 0) {
      searchTerms.push(...colors);
    }

    // If gender is specified, add it to the search
    if (genderFilter) {
      searchTerms.unshift(genderFilter);
    }

    // Create the query URL with all terms
    const query = searchTerms.join(' ');
    return `${this.baseUrl}/search?query=${encodeURIComponent(query)}&limit=10`;
  }

  /**
   * Convert Retailed API product data to our standard format
   */
  mapToStandardFormat(product: RetailedUrbanOutfittersProduct): ProductRecommendation {
    // Extract gender from product data or infer from title
    let gender = normalizeGender(product.gender);
    if (!gender || gender === 'ambiguous') {
      gender = guessGenderFromTitle(product.name);
    }

    // Format the price with currency
    const price = `$${product.price.current.toFixed(2)}`;

    // Get the image URL (first image or empty string if none)
    const imageUrl = product.images && product.images.length > 0 
      ? product.images[0] 
      : '';

    // Get additional image URLs for backup
    const additionalImages = product.images && product.images.length > 1
      ? product.images.slice(1)
      : [];

    // Combine categories and colors for tags
    const tags = [
      ...(product.categories || []),
      ...(product.colors || [])
    ];

    return {
      id: parseInt(product.id, 10) || Math.floor(Math.random() * 1000000),
      name: product.name,
      brand: product.brand || 'Urban Outfitters',
      price,
      description: product.description || `${product.name} from Urban Outfitters`,
      imageUrl,
      productUrl: product.url,
      backupImageUrls: additionalImages,
      tags,
      colors: product.colors,
      sizes: product.sizes,
      gender,
      source: 'urbanoutfitters'
    };
  }

  /**
   * Fetch products from Urban Outfitters via Retailed.io API
   */
  async fetchProducts(
    styleKeywords: string[] = [],
    styleCategories: string[] = [],
    colors: string[] = [],
    gender: string = 'auto'
  ): Promise<ProductRecommendation[]> {
    try {
      // Build the search query URL
      const normalizedGender = normalizeGender(gender);
      const searchUrl = this.buildSearchQuery(styleKeywords, styleCategories, colors, normalizedGender);
      
      console.log(`[UrbanOutfittersSource] Fetching products with query: ${searchUrl}`);

      // Make the API request
      const response = await fetch(searchUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey
        }
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
      }

      // Parse the response
      const data = await response.json() as RetailedApiResponse;
      
      // Check if we got valid data
      if (data.status !== 'success' || !Array.isArray(data.data)) {
        console.error('[UrbanOutfittersSource] API returned invalid data:', data.message || 'Unknown error');
        return [];
      }

      console.log(`[UrbanOutfittersSource] Found ${data.data.length} products from Urban Outfitters`);

      // Map the products to our standard format
      const products = data.data.map(product => this.mapToStandardFormat(product));

      // Apply gender filtering if needed
      let filteredProducts = products;
      if (gender !== 'all' && gender !== 'auto') {
        console.log(`[UrbanOutfittersSource] Filtering for gender: ${normalizedGender}`);
        filteredProducts = products.filter(product => {
          return product.gender === normalizedGender || product.gender === 'ambiguous';
        });
        console.log(`[UrbanOutfittersSource] After gender filtering: ${filteredProducts.length} products remain`);
      }

      // Return the results (limited to max 5 to avoid overwhelming the results)
      return filteredProducts.slice(0, 5);
    } catch (error) {
      console.error('[UrbanOutfittersSource] Error fetching products:', error);
      return [];
    }
  }
}