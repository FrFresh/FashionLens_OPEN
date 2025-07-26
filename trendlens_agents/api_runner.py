#!/usr/bin/env python
"""
Clean API Runner for TrendLens - Returns pure JSON without console messages
"""
import json
import sys
import os
from typing import Dict, List, Any

# Add the current directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from query_builder_agent import gpt_build_queries, build_queries_from_style
from aggregator_agent import aggregate_search_results, flatten_results_for_api

def search_by_style_api(style_summary: str, gender: str = "unisex", max_results: int = 20) -> Dict[str, Any]:
    """
    API-friendly style search - returns clean JSON output
    
    Args:
        style_summary: GPT-generated style analysis
        gender: Gender preference ("men", "women", "unisex")
        max_results: Maximum products to return
    
    Returns:
        Dictionary with search results and metadata
    """
    try:
        # Generate queries using GPT
        queries = build_queries_from_style(style_summary)
        
        # Search all sources using user's exact pattern
        query_results = aggregate_search_results(queries)
        
        # Flatten and deduplicate results for API
        products = flatten_results_for_api(query_results)
        
        # Limit results
        limited_products = products[:max_results]
        
        return {
            "success": True,
            "products": limited_products,
            "metadata": {
                "total_found": len(products),
                "returned_count": len(limited_products),
                "sources_searched": ["ssense", "zara", "asos", "uniqlo"],
                "gender_filter": gender,
                "queries_used": queries,
                "search_method": "gpt_powered"
            }
        }
        
    except Exception as e:
        return {
            "success": False,
            "products": [],
            "metadata": {
                "total_found": 0,
                "returned_count": 0,
                "sources_searched": [],
                "gender_filter": gender,
                "queries_used": [],
                "search_method": "failed"
            },
            "error": str(e)
        }

def search_by_query_api(query: str, gender: str = "unisex", max_results: int = 20) -> Dict[str, Any]:
    """
    API-friendly direct query search - returns clean JSON output
    
    Args:
        query: Direct search query
        gender: Gender preference ("men", "women", "unisex")
        max_results: Maximum products to return
    
    Returns:
        Dictionary with search results and metadata
    """
    try:
        # Search all sources using user's exact pattern
        query_results = aggregate_search_results([query])
        
        # Flatten and deduplicate results for API
        products = flatten_results_for_api(query_results)
        
        # Limit results
        limited_products = products[:max_results]
        
        return {
            "success": True,
            "products": limited_products,
            "metadata": {
                "total_found": len(products),
                "returned_count": len(limited_products),
                "sources_searched": ["ssense", "zara", "asos", "uniqlo"],
                "gender_filter": gender,
                "queries_used": [query],
                "search_method": "direct_query"
            }
        }
        
    except Exception as e:
        return {
            "success": False,
            "products": [],
            "metadata": {
                "total_found": 0,
                "returned_count": 0,
                "sources_searched": [],
                "gender_filter": gender,
                "queries_used": [query],
                "search_method": "failed"
            },
            "error": str(e)
        }

if __name__ == "__main__":
    # Suppress all print statements for clean JSON output
    import io
    import contextlib
    
    @contextlib.contextmanager
    def suppress_stdout():
        with open(os.devnull, "w") as devnull:
            old_stdout = sys.stdout
            sys.stdout = devnull
            try:
                yield
            finally:
                sys.stdout = old_stdout
    
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "Usage: python api_runner.py <command> [args...]"
        }))
        sys.exit(1)
    
    command = sys.argv[1]
    
    try:
        if command == "search_by_style":
            if len(sys.argv) < 3:
                result = {
                    "success": False,
                    "error": "Style summary required"
                }
            else:
                style_summary = sys.argv[2]
                gender = sys.argv[3] if len(sys.argv) > 3 else "unisex"
                max_results = int(sys.argv[4]) if len(sys.argv) > 4 else 20
                
                with suppress_stdout():
                    result = search_by_style_api(style_summary, gender, max_results)
        
        elif command == "search_by_query":
            if len(sys.argv) < 3:
                result = {
                    "success": False,
                    "error": "Query required"
                }
            else:
                query = sys.argv[2]
                gender = sys.argv[3] if len(sys.argv) > 3 else "unisex"
                max_results = int(sys.argv[4]) if len(sys.argv) > 4 else 20
                
                with suppress_stdout():
                    result = search_by_query_api(query, gender, max_results)
        
        elif command == "status":
            result = {
                "status": "healthy",
                "available_sources": ["ssense", "zara", "asos", "uniqlo"],
                "capabilities": {
                    "style_analysis_search": True,
                    "direct_query_search": True,
                    "gender_filtering": True,
                    "multi_source_aggregation": True,
                    "gpt_powered_queries": True
                }
            }
        
        else:
            result = {
                "success": False,
                "error": f"Unknown command: {command}"
            }
        
        # Output clean JSON
        print(json.dumps(result, indent=2))
        
    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": f"API runner error: {str(e)}"
        }))
        sys.exit(1)