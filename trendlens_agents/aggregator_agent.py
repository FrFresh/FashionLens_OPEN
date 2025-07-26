"""
Aggregator Agent - Combines results from multiple web scraping agents and ranks products
"""
import asyncio
from typing import List, Dict, Any, Optional, Union
from dataclasses import dataclass, asdict
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

# Import all web agents
from web_agents.ssense_agent import SsenseAgent, SsenseProduct
from web_agents.zara_agent import ZaraAgent, ZaraProduct
from web_agents.asos_agent import AsosAgent, AsosProduct
from web_agents.uniqlo_agent import UniqloAgent, UniqloProduct

# Import simplified agents
from web_agents.simplified_agents import search_ssense, search_zara, search_asos, search_uniqlo, aggregate_search_results

@dataclass
class AggregatedProduct:
    """Unified product representation from multiple sources"""
    title: str
    brand: str
    price: str
    image_url: str
    product_url: str
    source: str
    colors: List[str]
    description: str = ""
    availability: str = "in_stock"
    relevance_score: float = 0.0
    
    @classmethod
    def from_source_product(cls, product: Union[SsenseProduct, ZaraProduct, AsosProduct, UniqloProduct], source: str) -> 'AggregatedProduct':
        """Convert a source-specific product to AggregatedProduct"""
        return cls(
            title=product.title,
            brand=product.brand,
            price=product.price,
            image_url=product.image_url,
            product_url=product.product_url,
            source=source,
            colors=product.colors,
            description=product.description,
            availability=product.availability
        )

class AggregatorAgent:
    """Aggregates and ranks products from multiple fashion retailer agents"""
    
    def __init__(self):
        # Initialize all web agents
        self.agents = {
            'ssense': SsenseAgent(),
            'zara': ZaraAgent(),
            'asos': AsosAgent(),
            'uniqlo': UniqloAgent()
        }
        
        # Configuration
        self.max_results_per_source = 10
        self.max_workers = 4  # For concurrent requests
        self.timeout_seconds = 30  # Per agent timeout
    
    def search_all_sources(
        self,
        query: str,
        gender: str = "unisex",
        max_total_results: int = 40,
        sources: Optional[List[str]] = None
    ) -> List[AggregatedProduct]:
        """
        Search all configured sources for products
        
        Args:
            query: Search query string
            gender: Gender filter ("men", "women", "unisex")
            max_total_results: Maximum total products to return
            sources: List of source names to search (if None, searches all)
        
        Returns:
            List of AggregatedProduct objects sorted by relevance
        """
        if sources is None:
            sources = list(self.agents.keys())
        
        print(f"[AggregatorAgent] Searching {len(sources)} sources for '{query}' (gender: {gender})")
        
        all_products = []
        
        # Use ThreadPoolExecutor for concurrent agent execution
        with ThreadPoolExecutor(max_workers=self.max_workers) as executor:
            # Submit search tasks for each source
            future_to_source = {}
            for source_name in sources:
                if source_name in self.agents:
                    future = executor.submit(
                        self._search_single_source,
                        source_name,
                        query,
                        gender,
                        self.max_results_per_source
                    )
                    future_to_source[future] = source_name
            
            # Collect results as they complete
            for future in as_completed(future_to_source, timeout=self.timeout_seconds * len(sources)):
                source_name = future_to_source[future]
                try:
                    products = future.result(timeout=self.timeout_seconds)
                    print(f"[AggregatorAgent] {source_name}: {len(products)} products")
                    all_products.extend(products)
                except Exception as e:
                    print(f"[AggregatorAgent] {source_name} failed: {str(e)}")
                    continue
        
        # Rank and filter results
        ranked_products = self._rank_products(all_products, query)
        
        # Limit to max_total_results
        final_results = ranked_products[:max_total_results]
        
        print(f"[AggregatorAgent] Returning {len(final_results)} products from {len(set(p.source for p in final_results))} sources")
        
        return final_results
    
    def _search_single_source(
        self,
        source_name: str,
        query: str,
        gender: str,
        max_results: int
    ) -> List[AggregatedProduct]:
        """Search a single source and convert to AggregatedProduct format"""
        try:
            agent = self.agents[source_name]
            start_time = time.time()
            
            # Call the agent's search method
            raw_products = agent.search_products(query, gender, max_results)
            
            # Convert to AggregatedProduct format
            aggregated_products = []
            for product in raw_products:
                agg_product = AggregatedProduct.from_source_product(product, source_name)
                aggregated_products.append(agg_product)
            
            elapsed = time.time() - start_time
            print(f"[AggregatorAgent] {source_name} completed in {elapsed:.1f}s")
            
            return aggregated_products
            
        except Exception as e:
            print(f"[AggregatorAgent] Error searching {source_name}: {str(e)}")
            return []
    
    def _rank_products(self, products: List[AggregatedProduct], query: str) -> List[AggregatedProduct]:
        """
        Rank products by relevance to the search query
        
        Args:
            products: List of products to rank
            query: Original search query
        
        Returns:
            Products sorted by relevance score (highest first)
        """
        query_words = query.lower().split()
        
        for product in products:
            product.relevance_score = self._calculate_relevance_score(product, query_words)
        
        # Sort by relevance score (descending)
        return sorted(products, key=lambda p: p.relevance_score, reverse=True)
    
    def _calculate_relevance_score(self, product: AggregatedProduct, query_words: List[str]) -> float:
        """
        Calculate relevance score for a product based on query match
        
        Args:
            product: Product to score
            query_words: List of query words to match against
        
        Returns:
            Relevance score (higher is better)
        """
        score = 0.0
        product_text = f"{product.title} {product.brand} {product.description}".lower()
        
        # Exact query word matches in title (highest weight)
        for word in query_words:
            if word in product.title.lower():
                score += 10.0
        
        # Exact query word matches in brand
        for word in query_words:
            if word in product.brand.lower():
                score += 5.0
        
        # Partial matches in product text
        for word in query_words:
            if word in product_text:
                score += 2.0
        
        # Bonus for certain high-quality sources
        source_bonuses = {
            'ssense': 1.5,
            'uniqlo': 1.2,
            'zara': 1.0,
            'asos': 0.8
        }
        score *= source_bonuses.get(product.source, 1.0)
        
        # Bonus for products with images
        if product.image_url:
            score += 1.0
        
        # Bonus for products with price information
        if product.price and product.price != "Price not available":
            score += 0.5
        
        # Bonus for products with color information
        if product.colors:
            score += 0.5
        
        return score
    
    def search_by_style_analysis(
        self,
        style_summary: str,
        gender: str = "unisex",
        max_results: int = 30
    ) -> List[AggregatedProduct]:
        """
        Search products based on GPT-generated style analysis
        
        Args:
            style_summary: GPT-generated style analysis text
            gender: Gender preference
            max_results: Maximum products to return
        
        Returns:
            List of relevant products
        """
        print(f"[AggregatorAgent] Searching by style analysis (gender: {gender})")
        
        # Extract key terms from style summary for search
        search_terms = self._extract_search_terms_from_style(style_summary)
        
        all_results = []
        
        # Search for each extracted term
        for term in search_terms[:3]:  # Limit to top 3 terms to avoid too many requests
            print(f"[AggregatorAgent] Searching for style term: '{term}'")
            
            results = self.search_all_sources(
                query=term,
                gender=gender,
                max_total_results=max_results // len(search_terms[:3])
            )
            
            # Tag results with the search term for later analysis
            for result in results:
                if not hasattr(result, 'matched_terms'):
                    result.matched_terms = []
                result.matched_terms.append(term)
            
            all_results.extend(results)
        
        # Remove duplicates (same product from different searches)
        unique_results = self._deduplicate_products(all_results)
        
        # Re-rank based on style relevance
        style_ranked = self._rank_by_style_relevance(unique_results, style_summary)
        
        return style_ranked[:max_results]
    
    def _extract_search_terms_from_style(self, style_summary: str) -> List[str]:
        """Extract search terms from style summary"""
        # This is a simple implementation - could be enhanced with NLP
        style_summary_lower = style_summary.lower()
        
        # Common fashion terms to look for
        fashion_terms = [
            'hoodie', 'sweatshirt', 'pullover',
            'jeans', 'pants', 'trousers', 'chinos',
            'dress', 'midi dress', 'maxi dress',
            't-shirt', 'tee', 'shirt', 'blouse',
            'sneakers', 'boots', 'shoes',
            'jacket', 'coat', 'blazer',
            'sweater', 'cardigan', 'knit',
            'skirt', 'shorts',
            'bag', 'purse', 'backpack'
        ]
        
        # Colors
        colors = [
            'black', 'white', 'gray', 'grey', 'beige', 'navy',
            'blue', 'red', 'green', 'brown', 'pink', 'yellow'
        ]
        
        # Styles
        styles = [
            'casual', 'formal', 'sporty', 'elegant', 'minimalist',
            'vintage', 'modern', 'oversized', 'fitted', 'loose'
        ]
        
        found_terms = []
        
        # Extract fashion items
        for term in fashion_terms:
            if term in style_summary_lower:
                found_terms.append(term)
        
        # Extract colors with items
        for color in colors:
            if color in style_summary_lower:
                # Try to find associated items
                for item in fashion_terms:
                    if item in style_summary_lower:
                        found_terms.append(f"{color} {item}")
                        break
                else:
                    found_terms.append(color)
        
        # Extract style descriptors
        for style in styles:
            if style in style_summary_lower:
                found_terms.append(style)
        
        # Remove duplicates and return top terms
        unique_terms = list(dict.fromkeys(found_terms))
        return unique_terms[:5]  # Return top 5 terms
    
    def _deduplicate_products(self, products: List[AggregatedProduct]) -> List[AggregatedProduct]:
        """Remove duplicate products based on title and brand similarity"""
        unique_products = []
        seen_products = set()
        
        for product in products:
            # Create a signature for deduplication
            signature = f"{product.brand.lower()}_{product.title.lower()[:50]}"
            
            if signature not in seen_products:
                seen_products.add(signature)
                unique_products.append(product)
        
        return unique_products
    
    def _rank_by_style_relevance(
        self,
        products: List[AggregatedProduct],
        style_summary: str
    ) -> List[AggregatedProduct]:
        """Rank products by relevance to style summary"""
        style_words = style_summary.lower().split()
        
        for product in products:
            # Calculate style-specific relevance
            style_score = 0.0
            product_text = f"{product.title} {product.brand}".lower()
            
            # Count matching words
            for word in style_words:
                if len(word) > 3 and word in product_text:  # Ignore short words
                    style_score += 1.0
            
            # Bonus for exact phrase matches
            important_phrases = [
                'oversized', 'minimalist', 'casual', 'formal',
                'black', 'white', 'navy', 'beige'
            ]
            
            for phrase in important_phrases:
                if phrase in style_summary.lower() and phrase in product_text:
                    style_score += 2.0
            
            # Update the product's relevance score
            product.relevance_score = style_score
        
        return sorted(products, key=lambda p: p.relevance_score, reverse=True)
    
    def get_source_statistics(self) -> Dict[str, Dict[str, Any]]:
        """Get statistics about available sources"""
        stats = {}
        
        for source_name, agent in self.agents.items():
            stats[source_name] = {
                'name': source_name,
                'base_url': getattr(agent, 'base_url', 'Unknown'),
                'available': True,  # Could add availability checks here
                'last_used': None,  # Could track usage
                'success_rate': None  # Could track success rates
            }
        
        return stats
    
    def to_dict_list(self, products: List[AggregatedProduct]) -> List[Dict[str, Any]]:
        """Convert list of AggregatedProduct to list of dictionaries"""
        return [asdict(product) for product in products]

# Example usage and testing
if __name__ == "__main__":
    aggregator = AggregatorAgent()
    
    # Test basic search
    print("=== Testing Basic Search ===")
    results = aggregator.search_all_sources(
        query="black hoodie",
        gender="men",
        max_total_results=10
    )
    
    print(f"Found {len(results)} products:")
    for i, product in enumerate(results[:5], 1):
        print(f"{i}. {product.source} - {product.brand} - {product.title}")
        print(f"   Price: {product.price} | Score: {product.relevance_score:.2f}")
    
    # Test style-based search
    print("\n=== Testing Style-Based Search ===")
    style_analysis = """
    This person has a casual, minimalist style featuring oversized black hoodies,
    fitted grey sweatpants, and white sneakers. The aesthetic is comfortable yet put-together.
    """
    
    style_results = aggregator.search_by_style_analysis(
        style_summary=style_analysis,
        gender="unisex",
        max_results=8
    )
    
    print(f"Found {len(style_results)} style-matched products:")
    for i, product in enumerate(style_results[:3], 1):
        print(f"{i}. {product.source} - {product.brand} - {product.title}")
        print(f"   Score: {product.relevance_score:.2f}")