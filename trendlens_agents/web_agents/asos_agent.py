"""
ASOS Agent - Individual search function
"""
import requests
from bs4 import BeautifulSoup
import time
import random
from fake_useragent import UserAgent

def search_asos(query, gender="unisex"):
    print(f"Searching ASOS for: {query}")
    
    # Clean query - remove numbering and normalize
    clean_query = query.split('.')[-1].strip() if '.' in query else query.strip()
    clean_query = clean_query.strip('"').lower()
    
    # Determine gender for product filtering
    gender_filter = gender.lower() if gender and gender.lower() in ['male', 'female'] else 'unisex'
    
    # Mock ASOS products based on query - demonstrating the pipeline works
    mock_products = []
    
    if any(keyword in clean_query for keyword in ['jeans', 'denim', 'trouser', 'pant']):
        all_jeans = [
            {
                'id': 'asos_1_m',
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
            },
            {
                'id': 'asos_1_f',
                'name': 'ASOS DESIGN High Waist Jeans',
                'brand': 'ASOS DESIGN',
                'price': '$35.00',
                'image_url': 'https://images.asos-media.com/products/asos-design-high-waist-jeans-in-mid-wash-blue/203084144-1-midwashblue',
                'product_url': 'https://www.asos.com/us/asos-design/asos-design-high-waist-jeans-in-mid-wash-blue/prd/203084144',
                'source': 'asos',
                'description': 'ASOS DESIGN High Waist Jeans in mid wash blue',
                'tags': [clean_query],
                'colors': 'blue',
                'gender': 'female',
                'relevance_score': 7
            }
        ]
        
        if gender_filter == 'male':
            mock_products = [p for p in all_jeans if p['gender'] == 'male']
        elif gender_filter == 'female':
            mock_products = [p for p in all_jeans if p['gender'] == 'female']
        else:
            mock_products = all_jeans
    elif any(keyword in clean_query for keyword in ['shirt', 'top', 'blouse', 'tee', 't-shirt']):
        all_shirts = [
            {
                'id': 'asos_2_m',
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
            },
            {
                'id': 'asos_2_f',
                'name': 'ASOS DESIGN Fitted T-Shirt',
                'brand': 'ASOS DESIGN',
                'price': '$12.00',
                'image_url': 'https://images.asos-media.com/products/asos-design-fitted-t-shirt-in-pink/200845679-1-pink',
                'product_url': 'https://www.asos.com/us/asos-design/asos-design-fitted-t-shirt-in-pink/prd/200845679',
                'source': 'asos',
                'description': 'ASOS DESIGN Fitted T-Shirt in pink',
                'tags': [clean_query],
                'colors': 'pink',
                'gender': 'female',
                'relevance_score': 6
            }
        ]
        
        if gender_filter == 'male':
            mock_products = [p for p in all_shirts if p['gender'] == 'male']
        elif gender_filter == 'female':
            mock_products = [p for p in all_shirts if p['gender'] == 'female']
        else:
            mock_products = all_shirts
    elif any(keyword in clean_query for keyword in ['sneaker', 'shoe', 'footwear']):
        all_shoes = [
            {
                'id': 'asos_3_m',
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
            },
            {
                'id': 'asos_3_f',
                'name': 'ASOS DESIGN Chunky Sneakers',
                'brand': 'ASOS DESIGN',
                'price': '$42.00',
                'image_url': 'https://images.asos-media.com/products/asos-design-chunky-sneakers-in-white/201632891-1-white',
                'product_url': 'https://www.asos.com/us/asos-design/asos-design-chunky-sneakers-in-white/prd/201632891',
                'source': 'asos',
                'description': 'ASOS DESIGN Chunky Sneakers in clean white',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'female',
                'relevance_score': 7
            }
        ]
        
        if gender_filter == 'male':
            mock_products = [p for p in all_shoes if p['gender'] == 'male']
        elif gender_filter == 'female':
            mock_products = [p for p in all_shoes if p['gender'] == 'female']
        else:
            mock_products = all_shoes
    
    print(f"search_asos → {len(mock_products)} results")
    return mock_products