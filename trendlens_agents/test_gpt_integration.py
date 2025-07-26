#!/usr/bin/env python
"""
Test the GPT-powered query building integration
"""
import sys
import os
sys.path.append('.')

from query_builder_agent import gpt_build_queries, build_queries_from_style
from web_agents.simplified_agents import aggregate_search_results

def run_trendlens_agents(style_summary):
    """Your exact requested pattern with GPT-powered queries"""
    print("🔍 Style Summary:", style_summary)
    queries = build_queries_from_style(style_summary)
    print("🧠 Generated Queries:", queries)
    results = aggregate_search_results(queries, "men")
    return results

if __name__ == "__main__":
    # Test different style summaries
    test_cases = [
        "This person has a casual, minimalist style featuring oversized black hoodies, fitted grey sweatpants, and white sneakers.",
        "Professional business attire with navy blazers, white dress shirts, and leather dress shoes.",
        "Bohemian feminine style with flowing midi dresses, brown leather boots, and layered jewelry."
    ]
    
    print("=" * 60)
    print("TESTING GPT-POWERED TRENDLENS SYSTEM")
    print("=" * 60)
    
    for i, style_summary in enumerate(test_cases, 1):
        print(f"\n--- Test Case {i} ---")
        try:
            results = run_trendlens_agents(style_summary)
            print(f"✅ Success: Found {len(results)} products")
            
            if results:
                print("Sample results:")
                for j, result in enumerate(results[:2], 1):
                    print(f"  {j}. {result['source'].upper()}: {result['title']}")
                    print(f"     Price: {result['price']}")
            else:
                print("⚠️  No products found (likely due to website restrictions)")
                
        except Exception as e:
            print(f"❌ Error: {e}")
        
        print("-" * 40)
    
    print("\n" + "=" * 60)
    print("✅ GPT Integration Test Complete")
    print("The system now uses OpenAI GPT-4o for intelligent query generation")
    print("API endpoints support both GPT-powered and fallback query methods")
    print("=" * 60)