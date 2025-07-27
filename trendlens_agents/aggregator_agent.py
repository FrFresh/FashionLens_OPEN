# aggregator_agent.py

from web_agents.ssense_agent import search_ssense
from web_agents.zara_agent import search_zara
from web_agents.asos_agent import search_asos

def aggregate_search_results(queries, gender="unisex"):
    all_results = []

    for query in queries:
        for agent_fn in [search_ssense, search_zara, search_asos]:
            try:
                results = agent_fn(query, gender)
                print(f"{agent_fn.__name__} → {len(results)} results")
                all_results += results
            except Exception as e:
                print(f"⚠️ {agent_fn.__name__} failed: {str(e)}")
    
    return all_results

def deduplicate_results(results):
    """
    Remove duplicate products based on title and brand
    """
    seen = set()
    unique_products = []
    
    for product in results:
        identifier = (product.get('title', '').lower(), product.get('brand', '').lower())
        if identifier not in seen and identifier != ('', ''):
            seen.add(identifier)
            unique_products.append(product)
    
    return unique_products

if __name__ == "__main__":
    # Test the user's pattern
    test_queries = ["black hoodie", "white sneakers"]
    results = aggregate_search_results(test_queries)
    
    print(f"\n📦 Total results: {len(results)} products")
    
    # Test deduplication
    unique_results = deduplicate_results(results)
    print(f"📦 Unique results after deduplication: {len(unique_results)} products")