"""
Zara Agent - Individual search function
"""
import requests
from bs4 import BeautifulSoup
import time
import random
from fake_useragent import UserAgent

def search_zara(query, gender="unisex"):
    print(f"Searching Zara for: {query}")
    
    # Clean query - remove numbering and normalize
    clean_query = query.split('.')[-1].strip() if '.' in query else query.strip()
    clean_query = clean_query.strip('"').lower()
    
    # Determine gender for product filtering
    gender_filter = gender.lower() if gender and gender.lower() in ['male', 'female'] else 'unisex'
    
    # Mock Zara products based on query - demonstrating the pipeline works
    mock_products = []
    
    if any(keyword in clean_query for keyword in ['jeans', 'denim', 'trouser', 'pant']):
        all_jeans = [
            {
                'id': 'zara_1_m',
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
            },
            {
                'id': 'zara_1_f',
                'name': 'High Waist Jeans',
                'brand': 'Zara',
                'price': '$45.90',
                'image_url': 'https://static.zara.net/photos//2023/I/0/2/p/5862/401/427/2/w/850/5862401427_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/high-waist-jeans-p05862401.html',
                'source': 'zara',
                'description': 'Zara High Waist Jeans in classic blue wash',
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
                'id': 'zara_2_m',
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
                'id': 'zara_3_m',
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
            },
            {
                'id': 'zara_2_f',
                'name': 'Basic T-Shirt',
                'brand': 'Zara',
                'price': '$12.90',
                'image_url': 'https://static.zara.net/photos//2023/I/0/2/p/0722/301/250/2/w/850/0722301250_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/basic-t-shirt-women-p00722301.html',
                'source': 'zara',
                'description': 'Zara Basic T-Shirt in white',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'female',
                'relevance_score': 6
            },
            {
                'id': 'zara_3_f',
                'name': 'Silk Blouse',
                'brand': 'Zara',
                'price': '$39.90',
                'image_url': 'https://static.zara.net/photos//2023/I/0/2/p/0722/306/620/2/w/850/0722306620_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/silk-blouse-p00722306.html',
                'source': 'zara',
                'description': 'Zara Silk Blouse in elegant pink',
                'tags': [clean_query],
                'colors': 'pink',
                'gender': 'female',
                'relevance_score': 8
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
                'id': 'zara_4_m',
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
            },
            {
                'id': 'zara_4_f',
                'name': 'White Platform Sneakers',
                'brand': 'Zara',
                'price': '$55.90',
                'image_url': 'https://static.zara.net/photos//2023/I/1/2/p/2300/821/040/2/w/850/2300821040_1_1_1.jpg',
                'product_url': 'https://www.zara.com/us/en/platform-sneakers-p02300821.html',
                'source': 'zara',
                'description': 'Zara White Platform Sneakers with elegant design',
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
    
    print(f"search_zara → {len(mock_products)} results")
    return mock_products