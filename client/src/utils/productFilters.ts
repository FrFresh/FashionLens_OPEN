// Define the gender preference type locally to avoid server import issues
export type GenderPreference = 'male' | 'female' | 'ambiguous' | 'all';

// Product type matching our API response
export interface Product {
  id: number;
  name: string;
  brand: string;
  price: string;
  description: string;
  imageUrl: string;
  productUrl?: string;
  backupImageUrl?: string;
  backupImageUrls?: string[];
  tags?: string[];
  colors?: string[];
  sizes?: string[];
  gender?: string;
  relevanceScore?: number;
  matchingTags?: string[];
  source?: string;
}

/**
 * Filter products by specific style keywords
 * 
 * @param products Array of products to filter
 * @param styleKeywords Array of style keywords to match against
 * @returns Filtered array of products matching any of the style keywords
 */
export function filterProductsByStyle(
  products: Product[],
  styleKeywords: string[]
): Product[] {
  if (!styleKeywords.length) return products;
  
  return products.filter(product => {
    // Create a searchable text from product fields
    const productText = [
      product.name || '',
      product.description || '',
      ...(product.tags || [])
    ].join(' ').toLowerCase();
    
    // Check if any of the style keywords are found in the product text
    return styleKeywords.some(keyword => 
      productText.includes(keyword.toLowerCase())
    );
  });
}

/**
 * Filter products by gender, matching how our backend filters
 * 
 * @param products Array of products to filter
 * @param gender User's gender preference (male, female, ambiguous, all)
 * @returns Filtered array of products matching the gender preference
 */
export function filterProductsByGender(
  products: Product[],
  gender: string
): Product[] {
  if (!gender || gender === 'auto' || gender === 'all') {
    return products;
  }
  
  return products.filter(product => {
    const productGender = product.gender || 'ambiguous';
    return productGender === gender || productGender === 'ambiguous';
  });
}

/**
 * Combined function to filter products by both gender and style keywords
 * 
 * @param products Array of products to filter
 * @param gender User's gender preference
 * @param styleKeywords Array of style keywords to match against
 * @returns Filtered array of products matching both gender and style criteria
 */
export function filterProducts(
  products: Product[],
  gender: string,
  styleKeywords: string[]
): Product[] {
  // Apply gender filtering first
  const genderFiltered = filterProductsByGender(products, gender);
  
  // Then apply style keyword filtering
  return filterProductsByStyle(genderFiltered, styleKeywords);
}

/**
 * Format product data for display, similar to your Python example
 * 
 * @param product The product to format
 * @returns Formatted string representation of the product
 */
export function formatProductForDisplay(product: Product): string {
  const lines = [
    `${product.name} - ${product.brand} - ${product.price}`,
    `Tags: ${product.tags?.join(', ') || 'None'}`,
    `Image: ${product.imageUrl}`,
    `Link: ${product.productUrl || 'N/A'}`,
    '---'
  ];
  
  return lines.join('\n');
}

/**
 * Log filtered products to console in the same format as your Python example
 * 
 * @param products Array of filtered products to display
 */
export function displayFilteredProducts(products: Product[]): void {
  products.forEach(product => {
    console.log(`${product.name} - ${product.brand} - ${product.price}`);
    console.log(`Tags: ${product.tags?.join(', ') || 'None'}`);
    console.log(`Image: ${product.imageUrl}`);
    console.log(`Link: ${product.productUrl || 'N/A'}`);
    console.log('---');
  });
}