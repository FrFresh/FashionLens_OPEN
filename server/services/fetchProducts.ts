import fetch from 'node-fetch';
import { ProductRecommendation, ProductSource } from './productSources/types';
import { 
  filterProductsByGender, 
  normalizeGender, 
  GenderPreference,
  guessGenderFromTitle 
} from '../utils/genderFiltering';
import { enrichProductsWithTags } from './productTagEnrichment';

// Product source implementations
import { SSenseSource } from './productSources/ssense';
import { ZalandoSource } from './productSources/zalando';
import { NordstromSource } from './productSources/nordstrom';
import { ShopStyleSource } from './productSources/shopstyle';
import { AmazonFashionSource } from './productSources/amazon';
import { AsosSource } from './productSources/asos';
import { UrbanOutfittersSource } from './productSources/urbanOutfitters';
import { shopifySource } from './productSources/shopify';

// Register all sources (we can enable/disable sources as needed)
const productSources: ProductSource[] = [
  new SSenseSource(),
  new ZalandoSource(),
  new NordstromSource(),
  new ShopStyleSource(),
  new AmazonFashionSource(),
  new AsosSource(),
  new UrbanOutfittersSource(),
  shopifySource
];

/**
 * Helper function to count how many keywords match a product
 * @param product - The product to check
 * @param keywords - The list of keywords to match against
 * @returns The number of keywords that match the product
 */
function countKeywordMatches(product: ProductRecommendation, keywords: string[]): number {
  if (!keywords.length) return 0;
  
  let matches = 0;
  const productText = [
    product.name || '',
    product.description || '',
    ...(product.tags || [])
  ].join(' ').toLowerCase();
  
  // Count how many keywords are found in the product text
  keywords.forEach(keyword => {
    if (productText.includes(keyword.toLowerCase())) {
      matches++;
    }
  });
  
  return matches;
}

/**
 * Main function to fetch product recommendations from all enabled sources
 * @param styleKeywords - Specific keywords extracted from style analysis
 * @param styleCategories - Style categories from analysis
 * @param colors - Dominant colors from image
 * @param gender - Detected gender (male, female, ambiguous)
 * @param maxResults - Maximum results to return
 * @returns Array of product recommendations from all sources, sorted by relevance
 */
export async function fetchProducts(
  styleKeywords: string[] = [],
  styleCategories: string[] = [],
  colors: string[] = [],
  gender: string = 'auto',
  maxResults: number = 6
): Promise<ProductRecommendation[]> {
  try {
    console.log(`[fetchProducts] Starting to gather products from all sources`);
    console.log(`[fetchProducts] Search criteria: keywords=${styleKeywords.join(',')}, categories=${styleCategories.join(',')}, colors=${colors.join(',')}, gender=${gender}`);
    
    // Check if we have enough search criteria
    if (!styleKeywords.length && !styleCategories.length && !colors.length) {
      console.warn('[fetchProducts] No search criteria provided, using default values');
      styleCategories = ['contemporary'];
      colors = ['black', 'white'];
    }
    
    // Array to hold all recommendations from all sources
    let allRecommendations: ProductRecommendation[] = [];
    
    // Query all product sources in parallel
    const sourcePromises = productSources.map(async (source) => {
      try {
        // Check if the source is available
        const isAvailable = await source.isAvailable();
        
        if (!isAvailable) {
          console.log(`[fetchProducts] Source ${source.name} is not available, skipping`);
          return [];
        }
        
        console.log(`[fetchProducts] Fetching products from ${source.name}`);
        const startTime = Date.now();
        
        // Fetch products from this source
        const recommendations = await source.fetchProducts(
          styleKeywords,
          styleCategories,
          colors,
          gender
        );
        
        const duration = Date.now() - startTime;
        console.log(`[fetchProducts] Received ${recommendations.length} products from ${source.name} in ${duration}ms`);
        
        // Tag products with their source
        return recommendations.map(product => ({
          ...product,
          source: source.name
        }));
      } catch (error) {
        console.error(`[fetchProducts] Error fetching from ${source.name}:`, error);
        return [];
      }
    });
    
    // Wait for all sources to complete
    const results = await Promise.allSettled(sourcePromises);
    
    // Collect successful results
    results.forEach((result, index) => {
      if (result.status === 'fulfilled' && result.value.length > 0) {
        allRecommendations = [...allRecommendations, ...result.value];
      } else if (result.status === 'rejected') {
        console.error(`[fetchProducts] Source ${productSources[index].name} failed:`, result.reason);
      }
    });
    
    // If we got products from any source, combine and rank them
    if (allRecommendations.length > 0) {
      console.log(`[fetchProducts] Got ${allRecommendations.length} total recommendations to rank`);
      
      // Recalculate relevance for each product to ensure consistent scoring
      const recommendationsWithUpdatedScores = allRecommendations.map(product => {
        // Start with any existing relevance score
        let baseRelevance = product.relevanceScore || 0;
        
        // Calculate direct keyword matches (highest priority)
        const keywordMatches = countKeywordMatches(product, styleKeywords);
        
        // Calculate category/style matches (secondary priority)
        const categoryMatches = styleCategories.filter(category => {
          const productText = `${product.name} ${product.description} ${product.tags?.join(' ') || ''}`.toLowerCase();
          return productText.includes(category.toLowerCase());
        }).length;
        
        // Calculate color matches (tertiary priority)
        const colorMatches = colors.filter(color => {
          const productText = `${product.name} ${product.description} ${product.colors?.join(' ') || ''}`.toLowerCase();
          return productText.includes(color.toLowerCase());
        }).length;
        
        // Combine all scores with appropriate weights
        const combinedScore = (keywordMatches * 3) + (categoryMatches * 2) + colorMatches + baseRelevance;
        
        // Add explicit tags showing what matched
        const explicitMatchingTags = styleKeywords.filter(kw => 
          `${product.name} ${product.description}`.toLowerCase().includes(kw.toLowerCase())
        ).map(kw => `keyword:${kw}`);
        
        // Log high-scoring products
        if (combinedScore > 3) {
          console.log(`[fetchProducts] High-score product "${product.name}" (${product.source}): keyword=${keywordMatches}, category=${categoryMatches}, color=${colorMatches}, total=${combinedScore}`);
        }
        
        // Infer gender from product title if not specified
        let inferredGender = product.gender;
        if (!inferredGender) {
          inferredGender = guessGenderFromTitle(product.name);
          console.log(`[fetchProducts] Inferred gender for "${product.name}": ${inferredGender}`);
        }
        
        // Return product with updated relevance score and inferred gender
        return {
          ...product,
          gender: inferredGender,
          relevanceScore: combinedScore,
          matchingTags: [...(product.matchingTags || []), ...explicitMatchingTags]
        };
      });
      
      // Sort by the updated relevance scores (highest first)
      const sortedRecommendations = recommendationsWithUpdatedScores
        .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
      
      // Apply gender filtering if specified
      const normalizedGender = normalizeGender(gender);
      const genderFilteredRecommendations = filterProductsByGender(sortedRecommendations, normalizedGender);
      
      // Log the filtering results
      console.log(`[fetchProducts] Applied gender filter (${normalizedGender}): ${sortedRecommendations.length} → ${genderFilteredRecommendations.length} products`);
      
      // Log the top products and their scores
      console.log(`[fetchProducts] Returning ${Math.min(genderFilteredRecommendations.length, maxResults)} products sorted by relevance`);
      genderFilteredRecommendations.slice(0, 3).forEach((product, index) => {
        console.log(`[fetchProducts] Top #${index+1}: "${product.name}" from ${product.source} (score: ${product.relevanceScore}, gender: ${product.gender || 'unspecified'})`);
      });
      
      // Get the top N products to return
      const topProducts = genderFilteredRecommendations.slice(0, maxResults);
      
      // Enrich the top products with AI-generated style tags for better matching
      try {
        console.log(`[fetchProducts] Enriching top ${topProducts.length} products with AI-generated style tags`);
        const enrichedProducts = await enrichProductsWithTags(topProducts);
        return enrichedProducts;
      } catch (error) {
        console.error('[fetchProducts] Error enriching products with tags:', error);
        // Return non-enriched products if tag generation fails
        return topProducts;
      }
    }
    
    console.log('[fetchProducts] No products found from any source');
    return [];
    
  } catch (error) {
    console.error('[fetchProducts] Error gathering product recommendations:', error);
    return [];
  }
}