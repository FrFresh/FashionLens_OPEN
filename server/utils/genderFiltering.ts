/**
 * Gender filtering utility for fashion products
 * 
 * Provides functions to filter products based on user gender preferences
 * following fashion e-commerce standards (men, women, unisex/all)
 */

import { ProductRecommendation } from '../services/productSources/types';

// Gender type definition matching fashion retail standards
export type GenderPreference = 'male' | 'female' | 'ambiguous' | 'all';

// Map between internal gender types and display/UI terminology
export const genderDisplayMap = {
  'male': 'Men',
  'female': 'Women',
  'ambiguous': 'Unisex',
  'all': 'All Genders'
};

/**
 * Filters products based on user's gender preference
 * Includes unisex/all-gender products for any gender selection
 * 
 * @param products Array of product recommendations to filter
 * @param selectedGender User's gender preference (male, female, ambiguous, or all)
 * @returns Filtered array of products matching the gender preference
 */
export function filterProductsByGender(
  products: ProductRecommendation[],
  selectedGender: GenderPreference
): ProductRecommendation[] {
  // If "all" is selected, return all products without filtering
  if (selectedGender === 'all') {
    return products;
  }

  // Filter products based on gender
  return products.filter(product => {
    // Get the product's gender, defaulting to "ambiguous" (unisex) if not specified
    const productGender = product.gender?.toLowerCase() || 'ambiguous';
    
    // Include the product if:
    // 1. It matches the selected gender exactly, OR
    // 2. It's marked as unisex/ambiguous (which works for all genders)
    return productGender === selectedGender || productGender === 'ambiguous';
  });
}

/**
 * Normalize gender terms from various sources to our standard values
 * 
 * @param gender Gender string from external source
 * @returns Normalized gender value (male, female, ambiguous)
 */
export function normalizeGender(gender: string | undefined): GenderPreference {
  if (!gender) return 'ambiguous';
  
  const normalized = gender.toLowerCase().trim();
  
  // Map common gender terms to our standard values
  if (['male', 'men', 'man', 'm'].includes(normalized)) {
    return 'male';
  } else if (['female', 'women', 'woman', 'f', 'w'].includes(normalized)) {
    return 'female';
  } else if (['all', 'any', 'everyone'].includes(normalized)) {
    return 'all';
  } else {
    return 'ambiguous'; // Default for unisex, neutral, undefined, etc.
  }
}