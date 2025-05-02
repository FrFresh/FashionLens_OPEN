import { ProductRecommendation } from './productSources/types';
import { generateStyleTags } from './styleAnalysis';

/**
 * Enriches product data with AI-generated style tags
 * Uses the style tag generation function to add more relevant keywords
 * 
 * @param products Array of products to enrich with style tags
 * @returns Products with enhanced tag data
 */
export async function enrichProductsWithTags(products: ProductRecommendation[]): Promise<ProductRecommendation[]> {
  console.log(`[enrichProductsWithTags] Enriching ${products.length} products with AI-generated tags`);
  
  // Process products in batches to avoid overwhelming the API
  const BATCH_SIZE = 5;
  const enrichedProducts: ProductRecommendation[] = [];
  
  // Process products in batches
  for (let i = 0; i < products.length; i += BATCH_SIZE) {
    const batch = products.slice(i, i + BATCH_SIZE);
    
    // Process each product in parallel
    const batchPromises = batch.map(async (product) => {
      try {
        // Skip products that already have sufficient tags (3 or more)
        if (product.tags && product.tags.length >= 3) {
          console.log(`[enrichProductsWithTags] Product ${product.id} already has ${product.tags.length} tags, skipping`);
          return product;
        }
        
        // Combine name and description for better tag generation
        const fullDescription = `${product.name}. ${product.description || ''}`;
        
        // Generate style tags using AI
        const generatedTags = await generateStyleTags(fullDescription);
        
        // Combine with existing tags if any
        const existingTags = product.tags || [];
        // Use filter to create unique tags
        const combinedTags = [...existingTags];
        // Only add tags that don't already exist
        generatedTags.forEach(tag => {
          if (!combinedTags.includes(tag)) {
            combinedTags.push(tag);
          }
        });
        
        console.log(`[enrichProductsWithTags] Added tags for ${product.name}: ${generatedTags.join(', ')}`);
        
        // Return the product with enhanced tags
        return {
          ...product,
          tags: combinedTags,
          // Add the generated tags to matchingTags as well for display purposes
          matchingTags: [
            ...(product.matchingTags || []),
            ...generatedTags.map(tag => `ai-tag:${tag}`)
          ]
        };
      } catch (error) {
        console.error(`[enrichProductsWithTags] Error enriching product ${product.id}:`, error);
        return product; // Return original product if tag generation fails
      }
    });
    
    // Wait for all products in the batch to be processed
    const batchResults = await Promise.all(batchPromises);
    enrichedProducts.push(...batchResults);
    
    // Add a small delay between batches to avoid rate limits
    if (i + BATCH_SIZE < products.length) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  
  console.log(`[enrichProductsWithTags] Finished enriching ${enrichedProducts.length} products with tags`);
  return enrichedProducts;
}

/**
 * Enhances a single product with AI-generated style tags
 * Useful for detailed product pages or when adding individual products
 * 
 * @param product The product to enrich with style tags
 * @returns Product with enhanced tag data
 */
export async function enrichProductWithTags(product: ProductRecommendation): Promise<ProductRecommendation> {
  try {
    // Combine name and description for better tag generation
    const fullDescription = `${product.name}. ${product.description || ''}`;
    
    // Generate style tags using AI
    const generatedTags = await generateStyleTags(fullDescription);
    
    // Combine with existing tags if any
    const existingTags = product.tags || [];
    // Use filter to create unique tags
    const combinedTags = [...existingTags];
    // Only add tags that don't already exist
    generatedTags.forEach(tag => {
      if (!combinedTags.includes(tag)) {
        combinedTags.push(tag);
      }
    });
    
    console.log(`[enrichProductWithTags] Generated tags for ${product.name}: ${generatedTags.join(', ')}`);
    
    // Return the product with enhanced tags
    return {
      ...product,
      tags: combinedTags,
      // Add the generated tags to matchingTags as well for display purposes
      matchingTags: [
        ...(product.matchingTags || []),
        ...generatedTags.map(tag => `ai-tag:${tag}`)
      ]
    };
  } catch (error) {
    console.error(`[enrichProductWithTags] Error generating tags for ${product.name}:`, error);
    return product; // Return original product if tag generation fails
  }
}