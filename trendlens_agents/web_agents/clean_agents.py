"""
Clean Web Scraping Agents - Following user's simplified pattern
"""

def search_ssense(query):
    print(f"Skipping SSENSE search for query: {query}")
    return []

def search_zara(query):
    print(f"Skipping Zara search for query: {query}")
    return []

def search_asos(query):
    print(f"Skipping ASOS search for query: {query}")
    return []

def search_uniqlo(query):
    print(f"Skipping Uniqlo search for query: {query}")
    return []

# Test function
if __name__ == "__main__":
    test_queries = ["black hoodie", "white sneakers"]
    
    for query in test_queries:
        print(f"\nTesting query: {query}")
        ssense_results = search_ssense(query)
        zara_results = search_zara(query)
        asos_results = search_asos(query)
        uniqlo_results = search_uniqlo(query)
        
        print(f"SSENSE: {len(ssense_results)} results")
        print(f"ZARA: {len(zara_results)} results")
        print(f"ASOS: {len(asos_results)} results")
        print(f"UNIQLO: {len(uniqlo_results)} results")