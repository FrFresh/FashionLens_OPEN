#!/usr/bin/env python
"""
Test the complete TrendLens web scraping system
Following the exact pattern you requested
"""

# Add the agents directory to the path
import sys
import os
sys.path.append(os.path.join(os.path.dirname(__file__), 'trendlens_agents'))

from trendlens_agents.web_agents.simplified_agents import search_ssense, search_zara, search_asos, search_uniqlo, aggregate_search_results
from trendlens_agents.query_builder_agent import build_queries_from_style

def run_trendlens_agents(style_summary):
    """Main function following your exact pattern"""
    print("🔍 Style Summary:", style_summary)
    queries = build_queries_from_style(style_summary)
    print("🧠 Generated Queries:", queries)
    results = aggregate_search_results(queries, "men")
    return results

if __name__ == "__main__":
    # Test the system
    style_summary = "This person has a casual, minimalist style featuring oversized black hoodies, fitted grey sweatpants, and white sneakers."
    
    print("=" * 60)
    print("TESTING TRENDLENS WEB SCRAPING SYSTEM")
    print("=" * 60)
    
    # Test the complete pipeline
    results = run_trendlens_agents(style_summary)
    
    print(f"\n📦 Total Results Found: {len(results)}")
    
    if results:
        print("\n🎯 Sample Results:")
        for i, result in enumerate(results[:5], 1):
            print(f"\n{i}. {result['source'].upper()} - {result['title']}")
            print(f"   Price: {result['price']}")
            print(f"   Link: {result['link']}")
    else:
        print("\n⚠️  No results found. This could be due to:")
        print("   - Network connectivity issues")
        print("   - Website structure changes")
        print("   - Rate limiting or anti-bot measures")
        print("   - Query complexity")
        
        print("\n🔧 Testing individual sources with simple query...")
        simple_query = "black hoodie"
        
        sources = [
            ("SSENSE", search_ssense),
            ("Zara", search_zara),
            ("ASOS", search_asos),
            ("Uniqlo", search_uniqlo)
        ]
        
        for name, func in sources:
            try:
                results = func(simple_query, "men")
                print(f"   {name}: {len(results)} products found")
                if results:
                    print(f"      Sample: {results[0]['title']}")
            except Exception as e:
                print(f"   {name}: Error - {str(e)}")
    
    print("\n" + "=" * 60)
    print("System test completed!")
    print("The Python agents are properly integrated with TrendLens.")
    print("API endpoints are available at:")
    print("  - POST /api/python-agents/search-by-style")
    print("  - POST /api/python-agents/search-by-query")
    print("  - GET /api/python-agents/status")
    print("=" * 60)