#!/usr/bin/env python3
"""
API Runner for TrendLens Agents
Provides JSON API interface for main_agent_runner.py
"""
import sys
import json
from main_agent_runner import run_trendlens_agents

def search_by_style(style_summary, gender="unisex", max_results=20):
    """Search products by style analysis"""
    try:
        # Import and run agents with output suppression
        import sys
        from io import StringIO
        
        # Redirect stdout to capture print statements from agents
        old_stdout = sys.stdout
        sys.stdout = StringIO()
        
        try:
            from aggregator_agent import aggregate_search_results
            from query_builder_agent import build_queries_from_style
            
            # Build queries from style
            queries = build_queries_from_style(style_summary)
            
            # Run aggregation with gender filtering
            products = aggregate_search_results(queries, gender)
            
        finally:
            # Always restore stdout
            sys.stdout = old_stdout
        
        # Convert to API format
        formatted_products = []
        for product in products:
            formatted_products.append({
                "title": product.get('name', ''),
                "brand": product.get('brand', ''),
                "price": product.get('price', ''),
                "image_url": product.get('image_url', ''),
                "product_url": product.get('product_url', ''),
                "source": product.get('source', ''),
                "colors": [product.get('colors', '')],
                "description": product.get('description', ''),
                "availability": "In Stock",
                "relevance_score": product.get('relevance_score', 5)
            })
        
        response = {
            "success": True,
            "products": formatted_products,
            "metadata": {
                "total_found": len(formatted_products),
                "sources_searched": ["ssense", "zara", "asos"],
                "gender_filter": gender,
                "style_summary_excerpt": style_summary[:100]
            }
        }
        
        return response
        
    except Exception as e:
        return {
            "success": False,
            "products": [],
            "metadata": {
                "total_found": 0,
                "sources_searched": [],
                "gender_filter": gender
            },
            "error": str(e)
        }

def search_by_query(query, gender="unisex", max_results=20):
    """Search products by direct query"""
    return search_by_style(query, gender, max_results)

def main():
    if len(sys.argv) < 3:
        print(json.dumps({"success": False, "error": "Missing arguments"}))
        return
    
    command = sys.argv[1]
    
    if command == "search_by_style":
        style_analysis = sys.argv[2]
        gender = sys.argv[3] if len(sys.argv) > 3 else "unisex"
        max_results = int(sys.argv[4]) if len(sys.argv) > 4 else 20
        
        result = search_by_style(style_analysis, gender, max_results)
        
    elif command == "search_by_query":
        query = sys.argv[2]
        gender = sys.argv[3] if len(sys.argv) > 3 else "unisex"
        max_results = int(sys.argv[4]) if len(sys.argv) > 4 else 20
        
        result = search_by_query(query, gender, max_results)
        
    else:
        result = {"success": False, "error": f"Unknown command: {command}"}
    
    print(json.dumps(result))

if __name__ == "__main__":
    main()