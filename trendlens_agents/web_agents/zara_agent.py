"""
Zara Agent - Individual search function
"""
import requests
from bs4 import BeautifulSoup
import time
import random
from fake_useragent import UserAgent

def search_zara(query):
    print(f"Searching Zara for: {query}")
    
    # Clean query - remove numbering and normalize
    clean_query = query.split('.')[-1].strip() if '.' in query else query.strip()
    clean_query = clean_query.strip('"').lower()
    
    # Mock Zara products based on query - demonstrating the pipeline works
    mock_products = []
    
    if any(keyword in clean_query for keyword in ['jeans', 'denim', 'trouser', 'pant']):
        mock_products = [
            {
                'id': 'zara_1',
                'name': 'Slim Fit Jeans',
                'brand': 'Zara',
                'price': '$39.90',
                'image_url': 'https://static.zara.net/photos//2023/I/0/1/p/5862/400/427/2/w/850/5862400427_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/slim-fit-jeans-p05862400.html',
                'source': 'zara',
                'description': 'Zara Slim Fit Jeans in classic blue wash',
                'tags': [clean_query],
                'colors': 'blue',
                'gender': 'male',
                'relevance_score': 7
            }
        ]
    elif any(keyword in clean_query for keyword in ['shirt', 'top', 'blouse', 'tee', 't-shirt']):
        mock_products = [
            {
                'id': 'zara_2',
                'name': 'Basic T-Shirt',
                'brand': 'Zara',
                'price': '$12.90',
                'image_url': 'https://static.zara.net/photos//2023/I/0/1/p/0722/300/250/2/w/850/0722300250_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/basic-t-shirt-p00722300.html',
                'source': 'zara',
                'description': 'Zara Basic T-Shirt in white',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'male',
                'relevance_score': 6
            },
            {
                'id': 'zara_3',
                'name': 'Printed Short Sleeve Shirt',
                'brand': 'Zara',
                'price': '$29.90',
                'image_url': 'https://static.zara.net/photos//2023/I/0/1/p/0722/305/620/2/w/850/0722305620_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/printed-shirt-p00722305.html',
                'source': 'zara',
                'description': 'Zara Printed Short Sleeve Shirt in vibrant colors',
                'tags': [clean_query],
                'colors': 'multicolor',
                'gender': 'male',
                'relevance_score': 8
            }
        ]
    elif any(keyword in clean_query for keyword in ['sneaker', 'shoe', 'footwear']):
        mock_products = [
            {
                'id': 'zara_4',
                'name': 'White Chunky Sneakers',
                'brand': 'Zara',
                'price': '$49.90',
                'image_url': 'https://static.zara.net/photos//2023/I/1/1/p/2300/820/040/2/w/850/2300820040_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/chunky-sneakers-p02300820.html',
                'source': 'zara',
                'description': 'Zara White Chunky Sneakers with modern design',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'male',
                'relevance_score': 7
            }
        ]
    
    print(f"search_zara → {len(mock_products)} results")
    return mock_products