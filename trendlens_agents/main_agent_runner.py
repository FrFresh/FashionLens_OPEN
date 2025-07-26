"""
Main Agent Runner - Central interface for the TrendLens fashion scraping system
"""
import json
import sys
import os
from typing import Dict, List, Any, Optional
from dataclasses import asdict

# Add the current directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from query_builder_agent import QueryBuilderAgent, StyleQuery, build_queries_from_style
from aggregator_agent import AggregatorAgent, AggregatedProduct
from web_agents.simplified_agents import aggregate_search_results

class TrendLensAgentRunner:
    """Main orchestrator for the TrendLens fashion recommendation system"""
    
    def __init__(self):
        self.query_builder = QueryBuilderAgent()
        self.aggregator = AggregatorAgent()
        
        # Configuration
        self.default_max_results = 20
        self.default_sources = ['ssense', 'zara', 'asos', 'uniqlo']
    
    def run_trendlens_agents(self, style_summary: str, gender: str = "unisex") -> List[Dict[str, Any]]:
        """
        Main function following your requested pattern
        
        Args:
            style_summary: GPT-generated style analysis
            gender: Gender preference ("men", "women", "unisex")
        
        Returns:
            List of product dictionaries
        """
        print("🔍 Style Summary:", style_summary)
        queries = build_queries_from_style(style_summary)
        print("🧠 Generated Queries:", queries)
        results = aggregate_search_results(queries, gender)
        return results

    def search_by_style_analysis(
        self,
        style_summary: str,
        gender: str = "unisex",
        max_results: int = None,
        sources: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Main entry point for style-based product search
        
        Args:
            style_summary: GPT-generated style analysis
            gender: Gender preference ("men", "women", "unisex")
            max_results: Maximum products to return
            sources: List of sources to search
        
        Returns:
            Dictionary with search results and metadata
        """
        if max_results is None:
            max_results = self.default_max_results
        
        if sources is None:
            sources = self.default_sources
        
        print(f"[TrendLensRunner] Starting style-based search")
        print(f"Style summary: {style_summary[:100]}...")
        print(f"Gender: {gender}, Max results: {max_results}")
        
        try:
            # Step 1: Build search queries from style analysis
            queries = self.query_builder.build_queries_from_style(
                style_summary, 
                max_queries=3
            )
            
            if not queries:
                return {
                    'success': False,
                    'error': 'No search queries could be generated from style analysis',
                    'products': [],
                    'metadata': {}
                }
            
            print(f"[TrendLensRunner] Generated {len(queries)} search queries")
            for i, query in enumerate(queries, 1):
                print(f"  {i}. {query.to_search_string()}")
            
            # Step 2: Search all sources using the aggregator
            all_products = []
            
            for query in queries:
                # Search for this specific query
                products = self.aggregator.search_all_sources(
                    query=query.to_search_string(),
                    gender=gender,
                    max_total_results=max_results // len(queries),
                    sources=sources
                )
                
                # Tag products with query information
                for product in products:
                    product.query_info = {
                        'item_type': query.item_type,
                        'keywords': query.keywords,
                        'colors': query.colors,
                        'styles': query.styles
                    }
                
                all_products.extend(products)
            
            # Step 3: Deduplicate and rank final results
            unique_products = self.aggregator._deduplicate_products(all_products)
            final_products = self.aggregator._rank_by_style_relevance(
                unique_products, 
                style_summary
            )
            
            # Limit to max_results
            final_products = final_products[:max_results]
            
            # Step 4: Format response
            response = {
                'success': True,
                'products': [self._format_product_for_api(p) for p in final_products],
                'metadata': {
                    'total_found': len(final_products),
                    'queries_used': [q.to_search_string() for q in queries],
                    'sources_searched': sources,
                    'gender_filter': gender,
                    'search_time': 'calculated_in_production',  # Would be calculated in real implementation
                    'style_summary_excerpt': style_summary[:200]
                }
            }
            
            print(f"[TrendLensRunner] Successfully found {len(final_products)} products")
            return response
            
        except Exception as e:
            print(f"[TrendLensRunner] Error in style-based search: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'products': [],
                'metadata': {}
            }
    
    def search_by_query(
        self,
        query: str,
        gender: str = "unisex",
        max_results: int = None,
        sources: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """
        Direct product search by query string
        
        Args:
            query: Search query string
            gender: Gender preference
            max_results: Maximum products to return
            sources: List of sources to search
        
        Returns:
            Dictionary with search results
        """
        if max_results is None:
            max_results = self.default_max_results
        
        if sources is None:
            sources = self.default_sources
        
        print(f"[TrendLensRunner] Direct search for '{query}'")
        
        try:
            products = self.aggregator.search_all_sources(
                query=query,
                gender=gender,
                max_total_results=max_results,
                sources=sources
            )
            
            response = {
                'success': True,
                'products': [self._format_product_for_api(p) for p in products],
                'metadata': {
                    'total_found': len(products),
                    'query': query,
                    'sources_searched': sources,
                    'gender_filter': gender
                }
            }
            
            print(f"[TrendLensRunner] Found {len(products)} products")
            return response
            
        except Exception as e:
            print(f"[TrendLensRunner] Error in direct search: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'products': [],
                'metadata': {}
            }
    
    def _format_product_for_api(self, product: AggregatedProduct) -> Dict[str, Any]:
        """Format product for API response"""
        formatted = {
            'title': product.title,
            'brand': product.brand,
            'price': product.price,
            'image_url': product.image_url,
            'product_url': product.product_url,
            'source': product.source,
            'colors': product.colors,
            'description': product.description,
            'availability': product.availability,
            'relevance_score': round(product.relevance_score, 2)
        }
        
        # Add query info if available
        if hasattr(product, 'query_info'):
            formatted['query_info'] = product.query_info
        
        # Add matched terms if available
        if hasattr(product, 'matched_terms'):
            formatted['matched_terms'] = product.matched_terms
        
        return formatted
    
    def get_system_status(self) -> Dict[str, Any]:
        """Get status information about the agent system"""
        try:
            source_stats = self.aggregator.get_source_statistics()
            
            return {
                'status': 'healthy',
                'available_sources': list(source_stats.keys()),
                'source_details': source_stats,
                'capabilities': {
                    'style_analysis_search': True,
                    'direct_query_search': True,
                    'gender_filtering': True,
                    'multi_source_aggregation': True,
                    'relevance_ranking': True
                },
                'supported_genders': ['men', 'women', 'unisex'],
                'max_results_per_search': 100
            }
            
        except Exception as e:
            return {
                'status': 'error',
                'error': str(e),
                'available_sources': [],
                'capabilities': {}
            }
    
    def test_single_source(self, source_name: str, query: str = "black hoodie") -> Dict[str, Any]:
        """Test a single source for debugging"""
        if source_name not in self.aggregator.agents:
            return {
                'success': False,
                'error': f"Source '{source_name}' not available",
                'available_sources': list(self.aggregator.agents.keys())
            }
        
        try:
            agent = self.aggregator.agents[source_name]
            products = agent.search_products(query, "unisex", 5)
            
            return {
                'success': True,
                'source': source_name,
                'query': query,
                'products_found': len(products),
                'sample_products': [
                    {
                        'title': p.title,
                        'brand': p.brand,
                        'price': p.price,
                        'image_url': p.image_url
                    } for p in products[:3]
                ]
            }
            
        except Exception as e:
            return {
                'success': False,
                'source': source_name,
                'error': str(e)
            }

def main():
    """Command-line interface for testing"""
    if len(sys.argv) < 2:
        print("Usage:")
        print("  python main_agent_runner.py style '<style_summary>' [gender] [max_results]")
        print("  python main_agent_runner.py query '<search_query>' [gender] [max_results]")
        print("  python main_agent_runner.py test <source_name> [query]")
        print("  python main_agent_runner.py status")
        return
    
    runner = TrendLensAgentRunner()
    command = sys.argv[1]
    
    if command == "style":
        if len(sys.argv) < 3:
            print("Error: Style summary required")
            return
        
        style_summary = sys.argv[2]
        gender = sys.argv[3] if len(sys.argv) > 3 else "unisex"
        max_results = int(sys.argv[4]) if len(sys.argv) > 4 else 10
        
        result = runner.search_by_style_analysis(style_summary, gender, max_results)
        print(json.dumps(result, indent=2))
    
    elif command == "query":
        if len(sys.argv) < 3:
            print("Error: Search query required")
            return
        
        query = sys.argv[2]
        gender = sys.argv[3] if len(sys.argv) > 3 else "unisex"
        max_results = int(sys.argv[4]) if len(sys.argv) > 4 else 10
        
        result = runner.search_by_query(query, gender, max_results)
        print(json.dumps(result, indent=2))
    
    elif command == "test":
        if len(sys.argv) < 3:
            print("Error: Source name required")
            return
        
        source_name = sys.argv[2]
        query = sys.argv[3] if len(sys.argv) > 3 else "black hoodie"
        
        result = runner.test_single_source(source_name, query)
        print(json.dumps(result, indent=2))
    
    elif command == "status":
        result = runner.get_system_status()
        print(json.dumps(result, indent=2))
    
    else:
        print(f"Unknown command: {command}")

if __name__ == "__main__":
    main()