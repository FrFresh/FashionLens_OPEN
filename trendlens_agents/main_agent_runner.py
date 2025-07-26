# main_agent_runner.py

from query_builder_agent import build_queries_from_style
from aggregator_agent import aggregate_search_results

def run_trendlens_agents(style_summary):
    print("🧠 Style Summary:", style_summary)
    
    queries = build_queries_from_style(style_summary)
    print("🔎 Search Queries:", queries)
    
    results = aggregate_search_results(queries)
    print(f"✅ Total Products Found: {len(results)}")
    
    return results

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1:
        style_input = sys.argv[1]
        print("=" * 60)
        print("TRENDLENS AGENT RUNNER")
        print("=" * 60)
        
        products = run_trendlens_agents(style_input)
        
        print("\n" + "=" * 60)
        print(f"COMPLETED: Found {len(products)} products")
        print("=" * 60)
    else:
        print("Usage: python main_agent_runner.py \"style description\"")
        
        # Test with sample data
        test_styles = [
            "Casual minimalist style with oversized black hoodie and white sneakers",
            "Professional business attire with navy blazer",
            "Bohemian feminine style with flowing midi dresses"
        ]
        
        for style in test_styles:
            print(f"\nTesting: {style}")
            products = run_trendlens_agents(style)
            print(f"Result: {len(products)} products\n")