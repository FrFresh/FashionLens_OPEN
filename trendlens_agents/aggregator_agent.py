"""
Aggregator Agent - Following user's exact pattern
"""
from web_agents.simplified_agents import search_ssense, search_zara, search_asos

def aggregate_search_results(queries):
    """
    Aggregate search results from all sources following user's exact pattern
    """
    all_results = {}

    for query in queries:
        ssense = search_ssense(query)
        zara = search_zara(query)
        asos = search_asos(query)

        print(f"[SSENSE] {len(ssense)} results")
        print(f"[ZARA] {len(zara)} results")
        print(f"[ASOS] {len(asos)} results")

        all_results[query] = {
            "ssense": ssense,
            "zara": zara,
            "asos": asos
        }

    return all_results

def flatten_results_for_api(query_results):
    """
    Convert the nested query results into a flat list for API response
    """
    all_products = []
    
    for query, sources in query_results.items():
        for source_name, products in sources.items():
            for product in products:
                # Add query context to each product
                product["matched_query"] = query
                all_products.append(product)
    
    # Remove duplicates based on title and brand
    seen = set()
    unique_products = []
    
    for product in all_products:
        identifier = (product.get('title', '').lower(), product.get('brand', '').lower())
        if identifier not in seen and identifier != ('', ''):
            seen.add(identifier)
            unique_products.append(product)
    
    return unique_products

if __name__ == "__main__":
    # Test the user's pattern
    test_queries = ["black hoodie", "white sneakers"]
    results = aggregate_search_results(test_queries)
    
    print(f"\n📊 Query-based results structure:")
    for query, sources in results.items():
        print(f"Query: {query}")
        for source, products in sources.items():
            print(f"  {source}: {len(products)} products")
    
    # Test flattened version
    flat_results = flatten_results_for_api(results)
    print(f"\n📦 Flattened: {len(flat_results)} unique products")