import { ProductRecommendation, ProductSource } from './types';
import fetch from 'node-fetch';

/**
 * Shopify Storefront API Product Source Implementation
 * Integrates with Shopify's Storefront API to fetch fashion products from multiple stores
 */

interface ShopifyProduct {
  id: string;
  title: string;
  vendor: string;
  productType: string;
  description: string;
  handle: string;
  variants: {
    edges: Array<{
      node: {
        id: string;
        title: string;
        price: {
          amount: string;
          currencyCode: string;
        };
        availableForSale: boolean;
        image?: {
          url: string;
          altText?: string;
        };
      };
    }>;
  };
  images: {
    edges: Array<{
      node: {
        url: string;
        altText?: string;
      };
    }>;
  };
  tags: string[];
  onlineStoreUrl?: string;
}

interface ShopifyStorefrontResponse {
  data: {
    products: {
      edges: Array<{
        node: ShopifyProduct;
      }>;
    };
  };
}

class ShopifySource implements ProductSource {
  name = 'shopify';
  baseUrl = 'https://shopify.dev/api/storefront';
  maxResults = 20;
  
  // List of popular fashion Shopify stores to search
  private fashionStores = [
    { domain: 'shop.gymshark.com', accessToken: process.env.GYMSHARK_STOREFRONT_TOKEN },
    { domain: 'allbirds.com', accessToken: process.env.ALLBIRDS_STOREFRONT_TOKEN },
    { domain: 'bombas.com', accessToken: process.env.BOMBAS_STOREFRONT_TOKEN },
    { domain: 'everlane.com', accessToken: process.env.EVERLANE_STOREFRONT_TOKEN },
    { domain: 'kotn.com', accessToken: process.env.KOTN_STOREFRONT_TOKEN }
  ];

  async isAvailable(): Promise<boolean> {
    // Check if at least one store has a valid token
    const hasValidToken = this.fashionStores.some(store => store.accessToken);
    
    if (!hasValidToken) {
      console.log('[ShopifySource] No Shopify Storefront access tokens found');
      return false;
    }

    try {
      // Test with the first available store
      const testStore = this.fashionStores.find(store => store.accessToken);
      if (!testStore) return false;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`https://${testStore.domain}/api/2023-10/graphql.json`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Shopify-Storefront-Access-Token': testStore.accessToken!
        },
        body: JSON.stringify({
          query: `
            query {
              products(first: 1) {
                edges {
                  node {
                    id
                    title
                  }
                }
              }
            }
          `
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        console.log('[ShopifySource] Storefront API connection successful');
        return true;
      } else {
        console.log(`[ShopifySource] API test failed with status ${response.status}`);
        return false;
      }
    } catch (error: any) {
      console.log(`[ShopifySource] isAvailable check failed:`, error.message);
      return false;
    }
  }

  async fetchProducts(
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[],
    gender: string,
    maxResults: number = 10
  ): Promise<ProductRecommendation[]> {
    try {
      console.log(`[ShopifySource] Searching Shopify stores for fashion products`);
      
      const allProducts: ProductRecommendation[] = [];
      const searchQuery = this.buildSearchQuery(styleKeywords, styleCategories, colors);
      
      // Search across all available stores
      for (const store of this.fashionStores) {
        if (!store.accessToken) continue;
        
        try {
          const storeProducts = await this.searchStore(store as { domain: string; accessToken: string }, searchQuery, maxResults);
          allProducts.push(...storeProducts);
        } catch (error) {
          console.log(`[ShopifySource] Failed to search ${store.domain}:`, error);
          continue;
        }
      }

      console.log(`[ShopifySource] Retrieved ${allProducts.length} products from Shopify stores`);

      if (allProducts.length === 0) {
        return [];
      }

      // Apply gender filtering
      const filteredProducts = this.filterByGender(allProducts, gender);
      console.log(`[ShopifySource] After gender filtering: ${filteredProducts.length} products remain`);

      // Sort by relevance score and return top results
      const sortedProducts = filteredProducts
        .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))
        .slice(0, maxResults);

      console.log(`[ShopifySource] Selected ${sortedProducts.length} most relevant products from Shopify`);
      return sortedProducts;

    } catch (error) {
      console.error(`[ShopifySource] Error searching products:`, error);
      return [];
    }
  }

  private async searchStore(
    store: { domain: string; accessToken: string },
    searchQuery: string,
    limit: number
  ): Promise<ProductRecommendation[]> {
    const query = `
      query getProducts($query: String!, $first: Int!) {
        products(query: $query, first: $first) {
          edges {
            node {
              id
              title
              vendor
              productType
              description
              handle
              tags
              variants(first: 5) {
                edges {
                  node {
                    id
                    title
                    price {
                      amount
                      currencyCode
                    }
                    availableForSale
                  }
                }
              }
              images(first: 5) {
                edges {
                  node {
                    url
                    altText
                  }
                }
              }
              onlineStoreUrl
            }
          }
        }
      }
    `;

    const response = await fetch(`https://${store.domain}/api/2023-10/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': store.accessToken
      },
      body: JSON.stringify({
        query,
        variables: {
          query: searchQuery,
          first: limit
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status}`);
    }

    const data: ShopifyStorefrontResponse = await response.json() as ShopifyStorefrontResponse;
    
    return data.data.products.edges.map(edge => this.transformShopifyProduct(edge.node, store.domain));
  }

  private buildSearchQuery(styleKeywords: string[], styleCategories: string[], colors: string[]): string {
    const terms = [...styleKeywords, ...styleCategories, ...colors].filter(Boolean);
    return terms.length > 0 ? terms.join(' OR ') : 'clothing OR fashion OR apparel';
  }

  private transformShopifyProduct(product: ShopifyProduct, storeDomain: string): ProductRecommendation {
    const firstVariant = product.variants.edges[0]?.node;
    const price = firstVariant?.price ? `$${parseFloat(firstVariant.price.amount).toFixed(2)}` : 'Price unavailable';
    
    return {
      id: parseInt(product.id.replace(/\D/g, '')) || Math.random() * 1000000,
      name: product.title,
      brand: product.vendor || storeDomain.split('.')[0],
      price,
      description: product.description || product.title,
      imageUrl: product.images.edges[0]?.node.url || '',
      productUrl: product.onlineStoreUrl || `https://${storeDomain}/products/${product.handle}`,
      backupImageUrls: product.images.edges.slice(1, 4).map(edge => edge.node.url),
      tags: this.extractTagsFromShopify(product),
      source: this.name,
      gender: this.normalizeGender(product.productType),
      relevanceScore: this.calculateRelevanceScore(product, [], [], [])
    };
  }

  private extractTagsFromShopify(product: ShopifyProduct): string[] {
    const tags: string[] = [];
    
    // Add existing Shopify tags
    if (product.tags) {
      tags.push(...product.tags);
    }
    
    // Extract tags from product type
    if (product.productType) {
      tags.push(...product.productType.toLowerCase().split(/[,\s]+/).filter(Boolean));
    }
    
    // Extract style tags from product title and description
    const text = `${product.title} ${product.description || ''}`.toLowerCase();
    
    const stylePatterns = [
      'casual', 'formal', 'business', 'elegant', 'chic', 'trendy', 'vintage',
      'modern', 'classic', 'sporty', 'athletic', 'luxury', 'premium',
      'streetwear', 'urban', 'bohemian', 'minimalist', 'oversized',
      'fitted', 'loose', 'slim', 'regular', 'plus size'
    ];
    
    stylePatterns.forEach(pattern => {
      if (text.includes(pattern)) {
        tags.push(pattern);
      }
    });
    
    // Remove duplicates and return first 5 tags
    return Array.from(new Set(tags)).slice(0, 5);
  }

  private normalizeGender(gender?: string): string {
    if (!gender) return 'ambiguous';
    
    const normalized = gender.toLowerCase();
    if (['men', 'male', 'mens', "men's", 'man'].includes(normalized)) return 'male';
    if (['women', 'female', 'womens', "women's", 'woman', 'ladies'].includes(normalized)) return 'female';
    return 'ambiguous';
  }

  private filterByGender(products: ProductRecommendation[], targetGender: string): ProductRecommendation[] {
    if (targetGender === 'auto' || targetGender === 'all') {
      return products;
    }

    return products.filter(product => {
      const productGender = product.gender || 'ambiguous';
      return productGender === targetGender || productGender === 'ambiguous';
    });
  }

  private calculateRelevanceScore(
    product: ShopifyProduct,
    styleKeywords: string[],
    styleCategories: string[],
    colors: string[]
  ): number {
    let score = 0;
    const text = `${product.title} ${product.description || ''}`.toLowerCase();
    
    // Style keyword matches (3 points each)
    styleKeywords.forEach(keyword => {
      if (text.includes(keyword.toLowerCase())) {
        score += 3;
      }
    });
    
    // Category matches (2 points each)
    styleCategories.forEach(category => {
      if (text.includes(category.toLowerCase()) || 
          product.productType?.toLowerCase().includes(category.toLowerCase())) {
        score += 2;
      }
    });
    
    // Color matches (1 point each)
    colors.forEach(color => {
      if (text.includes(color.toLowerCase())) {
        score += 1;
      }
    });
    
    // Brand recognition bonus
    const premiumBrands = ['nike', 'adidas', 'gucci', 'prada', 'louis vuitton', 'chanel'];
    if (premiumBrands.some(brand => product.vendor.toLowerCase().includes(brand))) {
      score += 2;
    }
    
    return score;
  }
}

// Export singleton instance
export const shopifySource = new ShopifySource();
export default shopifySource;