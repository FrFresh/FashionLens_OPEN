/**
 * Interface for product recommendation objects returned by all sources
 */
export interface ProductRecommendation {
  id: number;
  name: string;
  brand: string;
  price: string;
  description: string;
  imageUrl: string;
  productUrl?: string; // URL to view/purchase the product
  backupImageUrl?: string; // Single backup image URL to try if primary fails
  backupImageUrls?: string[]; // Array of backup image URLs to try sequentially
  tags?: string[];
  colors?: string[];
  sizes?: string[];
  gender?: string; // Product gender category (male, female, ambiguous)
  // Fields for enhanced recommendation logic
  relevanceScore?: number;
  matchingTags?: string[];
  source?: string; // Which product source this came from
}

/**
 * Options that can be passed to product source constructors
 */
export interface ProductSourceOptions {
  baseUrl?: string;
  maxResults?: number;
  apiKey?: string;
}

/**
 * Interface that all product sources must implement
 */
export interface ProductSource {
  name: string;
  baseUrl: string;
  maxResults: number;
  
  /**
   * Check if the source is available and operational
   * @returns true if the source is available, false otherwise
   */
  isAvailable(): Promise<boolean>;
  
  /**
   * Fetch product recommendations from this source
   * @param styleKeywords - Specific style keywords extracted from analysis
   * @param styleCategories - General style categories from analysis
   * @param colors - Dominant colors detected in the image
   * @param gender - Detected gender (male, female, or ambiguous)
   * @returns Array of product recommendations
   */
  fetchProducts(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string
  ): Promise<ProductRecommendation[]>;
}