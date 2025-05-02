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
 * Implementation follows the algorithm:
 * - For "all", return all products
 * - Otherwise, include products that:
 *   1. Match the selected gender directly, OR 
 *   2. Are unisex/gender-neutral (marked as "ambiguous" or "unisex")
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

  // Track how many products were filtered
  const originalCount = products.length;
  
  // Filter products based on gender
  const filtered = products.filter(product => {
    // Get the product's gender, defaulting to "ambiguous" (unisex) if not specified
    const productGender = (product.gender?.toLowerCase() || 'ambiguous');
    
    // Consider "unisex" as equivalent to "ambiguous" for compatibility with various data sources
    const normalizedProductGender = productGender === 'unisex' ? 'ambiguous' : productGender;
    
    // Include the product if:
    // 1. It matches the selected gender exactly, OR
    // 2. It's marked as unisex/ambiguous (which works for all genders)
    return normalizedProductGender === selectedGender || normalizedProductGender === 'ambiguous';
  });
  
  // Log the filtering results
  console.log(`[genderFiltering] Filtered products by gender '${selectedGender}': ${originalCount} → ${filtered.length}`);
  
  return filtered;
}

/**
 * Guess gender from product name/title when not explicitly provided
 * This uses common fashion item naming patterns to infer likely gender
 * 
 * The function looks for gender-specific fashion terminology that occurs in product titles
 * and makes an educated guess about the intended gender target of the product
 * 
 * @param title Product title or name
 * @returns Inferred gender (male, female, or ambiguous for unisex)
 */
export function guessGenderFromTitle(title: string): GenderPreference {
  if (!title) return 'ambiguous';
  
  const normalizedTitle = title.toLowerCase();
  
  // Common women's fashion terms
  const womensTerms = [
    // Clothing types
    'dress', 'skirt', 'blouse', 'leggings', 'bra', 'bikini', 'crop top',
    'maternity', 'bodysuit', 'womens', 'women', 'feminine', 'ballet flats',
    'tunic', 'midi', 'maxi', 'pleated', 'floral', 'lingerie', 'pumps', 'heels',
    // Additional women's specific items
    'pantyhose', 'stockings', 'bustier', 'corset', 'camisole', 'cardigan',
    'sheath', 'babydoll', 'gown', 'jumpsuit', 'romper', 'sundress',
    'halter', 'pencil skirt', 'a-line', 'pashmina', 'sarong', 'kaftan',
    'capri', 'ladies', 'she', 'womans', 'womenswear', 'female',
    // Female shoe types
    'wedges', 'stiletto', 'kitten heel', 'mule', 'espadrille', 'mary jane'
  ];
  
  // Common men's fashion terms
  const mensTerms = [
    // Clothing types
    'mens', ' men', 'men ', 'men\'s', 'masculine', 'tuxedo', 'bowtie', 'beard', 'oxford',
    'boxers', 'briefs', 'mustache grooming',
    // Additional men's specific items
    'suit', 'blazer', 'suspenders', 'necktie', 'cufflink',
    'loafer', 'wingtip', 'brogue', 'chino', 'trouser',
    ' he ', 'mans', 'menswear', 'male', 'gentleman', 'for men', 'men shoes',
    // Male shoe types
    'derby', 'monk strap', 'penny loafer', 'cap toe'
  ];
  
  // Explicitly unisex terms
  const unisexTerms = [
    'unisex', 'gender neutral', 'universal', 'non-binary', 
    'for all', 'everyone', 'all genders', 'androgynous'
  ];
  
  // Check for explicit unisex terms first
  for (const term of unisexTerms) {
    if (normalizedTitle.includes(term)) {
      console.log(`[guessGenderFromTitle] Found unisex term '${term}' in: "${title}"`);
      return 'ambiguous';
    }
  }
  
  // Check for women's terms
  for (const term of womensTerms) {
    if (normalizedTitle.includes(term)) {
      console.log(`[guessGenderFromTitle] Found women's term '${term}' in: "${title}"`);
      return 'female';
    }
  }
  
  // Check for men's terms
  for (const term of mensTerms) {
    if (normalizedTitle.includes(term)) {
      console.log(`[guessGenderFromTitle] Found men's term '${term}' in: "${title}"`);
      return 'male';
    }
  }
  
  // Default to ambiguous (unisex) when no clear indicators exist
  return 'ambiguous';
}

/**
 * Normalize gender terms from various sources to our standard values
 * Handles a wide variety of gender terminology across different fashion data sources
 * 
 * @param gender Gender string from external source
 * @returns Normalized gender value (male, female, ambiguous, all)
 */
export function normalizeGender(gender: string | undefined): GenderPreference {
  // Handle undefined, null, or empty string cases
  if (!gender || gender.trim() === '') return 'ambiguous';
  
  const normalized = gender.toLowerCase().trim();
  
  // Map common gender terms to our standard values
  if (['male', 'men', 'man', 'm', 'mens', "men's", 'masculine', 'boy', 'boys'].includes(normalized)) {
    return 'male';
  } else if (['female', 'women', 'woman', 'f', 'w', 'womens', "women's", 'feminine', 'girl', 'girls', 'ladies'].includes(normalized)) {
    return 'female';
  } else if (['all', 'any', 'everyone', 'all genders', 'both'].includes(normalized)) {
    return 'all';
  } else if (['unisex', 'neutral', 'androgynous', 'genderless', 'gender neutral', 'non-binary', 'nonbinary'].includes(normalized)) {
    return 'ambiguous';
  } else {
    // Log unknown gender terms for future improvements
    console.log(`[normalizeGender] Unknown gender term encountered: "${normalized}", defaulting to "ambiguous"`);
    return 'ambiguous'; // Default for any other terms
  }
}