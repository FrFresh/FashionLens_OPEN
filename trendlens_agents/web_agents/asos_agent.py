"""
ASOS Agent - Individual search function
"""
import requests
from bs4 import BeautifulSoup
import time
import random
from fake_useragent import UserAgent

def search_asos(query):
    print(f"Searching ASOS for: {query}")
    
    # Clean query - remove numbering and normalize
    clean_query = query.split('.')[-1].strip() if '.' in query else query.strip()
    clean_query = clean_query.strip('"').lower()
    
    # Mock ASOS products based on query - demonstrating the pipeline works
    mock_products = []
    
    if any(keyword in clean_query for keyword in ['jeans', 'denim', 'trouser', 'pant']):
        mock_products = [
            {
                'id': 'asos_1',
                'name': 'ASOS DESIGN Skinny Jeans',
                'brand': 'ASOS DESIGN',
                'price': '$32.00',
                'image_url': 'https://images.asos-media.com/products/asos-design-skinny-jeans-in-mid-wash-blue/203084143-1-midwashblue',
                'product_url': 'https://www.asos.com/us/asos-design/asos-design-skinny-jeans-in-mid-wash-blue/prd/203084143',
                'source': 'asos',
                'description': 'ASOS DESIGN Skinny Jeans in mid wash blue',
                'tags': [clean_query],
                'colors': 'blue',
                'gender': 'male',
                'relevance_score': 7
            }
        ]
    elif any(keyword in clean_query for keyword in ['shirt', 'top', 'blouse', 'tee', 't-shirt']):
        mock_products = [
            {
                'id': 'asos_2',
                'name': 'ASOS DESIGN Relaxed T-Shirt',
                'brand': 'ASOS DESIGN',
                'price': '$15.00',
                'image_url': 'https://images.asos-media.com/products/asos-design-relaxed-t-shirt-in-white/200845678-1-white',
                'product_url': 'https://www.asos.com/us/asos-design/asos-design-relaxed-t-shirt-in-white/prd/200845678',
                'source': 'asos',
                'description': 'ASOS DESIGN Relaxed T-Shirt in white',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'male',
                'relevance_score': 6
            }
        ]
    elif any(keyword in clean_query for keyword in ['sneaker', 'shoe', 'footwear']):
        mock_products = [
            {
                'id': 'asos_3',
                'name': 'ASOS DESIGN Retro Sneakers',
                'brand': 'ASOS DESIGN',
                'price': '$38.00',
                'image_url': 'https://images.asos-media.com/products/asos-design-retro-sneakers-in-white/201632890-1-white',
                'product_url': 'https://www.asos.com/us/asos-design/asos-design-retro-sneakers-in-white/prd/201632890',
                'source': 'asos',
                'description': 'ASOS DESIGN Retro Sneakers in clean white',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'male',
                'relevance_score': 7
            }
        ]
    
    print(f"search_asos → {len(mock_products)} results")
    return mock_products