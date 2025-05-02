import { ProductRecommendation } from './productFilters';

/**
 * Combined gender and style filtering function
 * Filters products to match both user gender preference AND style keywords
 * This is a direct implementation of the Python filter_products function
 * 
 * @param products Array of products to filter
 * @param userGender User's gender preference (male, female, or unisex)
 * @param styleKeywords Array of style keywords to match against product tags
 * @returns Filtered array of products matching both gender and style criteria
 */
export function filterProductsByGenderAndStyle(
  products: ProductRecommendation[],
  userGender: string,
  styleKeywords: string[]
): ProductRecommendation[] {
  // Normalize the user gender for case-insensitive comparison
  const normalizedUserGender = userGender.toLowerCase();
  
  // Track original count for logging
  const originalCount = products.length;
  
  // Filter products that match both gender and style criteria
  const filtered = products.filter(product => {
    // Get product gender, default to unisex if not specified
    const productGender = (product.gender?.toLowerCase() || 'unisex');
    
    // First filter: Skip if gender doesn't match and isn't unisex
    if (productGender !== normalizedUserGender && productGender !== 'unisex' && productGender !== 'ambiguous') {
      return false;
    }
    
    // Second filter: Check for at least one matching style keyword
    const productTags = product.tags || [];
    const hasMatchingTag = styleKeywords.some(keyword => 
      productTags.some(tag => 
        tag.toLowerCase().includes(keyword.toLowerCase())
      )
    );
    
    return hasMatchingTag;
  });
  
  // Log the filtering results
  console.log(`[genderStyleFiltering] Filtered by gender=${userGender} and style keywords: ${originalCount} → ${filtered.length}`);
  if (filtered.length > 0) {
    console.log(`[genderStyleFiltering] Style keywords used: ${styleKeywords.join(', ')}`);
    console.log(`[genderStyleFiltering] Top results: ${filtered.slice(0, 3).map(p => p.name).join(', ')}`);
  } else {
    console.log(`[genderStyleFiltering] Warning: No products match both gender=${userGender} and style keywords: ${styleKeywords.join(', ')}`);
  }
  
  return filtered;
}

/**
 * Extended combined filtering function with additional options
 * Building on the basic gender+style filter by adding price, brand, and source filtering
 * 
 * @param products Array of products to filter
 * @param filters Object containing various filter criteria
 * @returns Filtered array of products matching all specified criteria
 */
export function filterProductsExtended(
  products: ProductRecommendation[],
  filters: {
    gender?: string;
    styleKeywords?: string[];
    minPrice?: number;
    maxPrice?: number;
    brands?: string[];
    sources?: string[];
  }
): ProductRecommendation[] {
  // Normalize and default values
  const gender = filters.gender?.toLowerCase() || 'all';
  const styleKeywords = filters.styleKeywords || [];
  const brands = filters.brands || [];
  const sources = filters.sources || [];
  
  // Track original count for logging
  const originalCount = products.length;
  
  // Perform combined filtering
  const filtered = products.filter(product => {
    // 1. Gender filtering
    if (gender !== 'all') {
      const productGender = (product.gender?.toLowerCase() || 'unisex');
      if (productGender !== gender && productGender !== 'unisex' && productGender !== 'ambiguous') {
        return false;
      }
    }
    
    // 2. Style keyword filtering (if specified)
    if (styleKeywords.length > 0) {
      const productTags = product.tags || [];
      const hasMatchingTag = styleKeywords.some(keyword => 
        productTags.some(tag => 
          tag.toLowerCase().includes(keyword.toLowerCase())
        )
      );
      if (!hasMatchingTag) {
        return false;
      }
    }
    
    // 3. Price range filtering (if specified)
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceString = product.price || '0';
      const numericPrice = parseFloat(priceString.replace(/[^0-9.]/g, ''));
      
      if (filters.minPrice !== undefined && numericPrice < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice !== undefined && numericPrice > filters.maxPrice) {
        return false;
      }
    }
    
    // 4. Brand filtering (if specified)
    if (brands.length > 0) {
      const productBrand = product.brand?.toLowerCase() || '';
      const matchesBrand = brands.some(brand => 
        productBrand.includes(brand.toLowerCase())
      );
      if (!matchesBrand) {
        return false;
      }
    }
    
    // 5. Source filtering (if specified)
    if (sources.length > 0) {
      const productSource = product.source?.toLowerCase() || '';
      const matchesSource = sources.some(source => 
        productSource === source.toLowerCase()
      );
      if (!matchesSource) {
        return false;
      }
    }
    
    // If it passed all filters, include the product
    return true;
  });
  
  // Log the combined filtering results
  console.log(`[combinedFiltering] Applied ${Object.keys(filters).filter(k => 
    filters[k as keyof typeof filters] !== undefined &&
    (Array.isArray(filters[k as keyof typeof filters]) ? 
      (filters[k as keyof typeof filters] as any[]).length > 0 : true)
  ).length} filters: ${originalCount} → ${filtered.length} products`);
  
  return filtered;
}

/**
 * Display filtered products in console
 * Helper function to visualize filtered products
 * 
 * @param products Array of filtered products to display
 */
export function displayFilteredProducts(products: ProductRecommendation[]): void {
  console.log(`Found ${products.length} matching products:`);
  products.forEach((product, index) => {
    console.log(`${index + 1}. ${product.name}`);
    console.log(`   Brand: ${product.brand}`);
    console.log(`   Price: ${product.price}`);
    console.log(`   Gender: ${product.gender || 'unisex'}`);
    console.log(`   Tags: ${product.tags?.join(', ') || 'none'}`);
    console.log(`   URL: ${product.productUrl || 'N/A'}`);
    console.log('');
  });
}