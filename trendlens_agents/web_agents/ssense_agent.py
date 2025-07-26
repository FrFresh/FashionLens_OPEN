"""
SSENSE Agent - Individual search function
"""
import requests
from bs4 import BeautifulSoup
import time
import random
from fake_useragent import UserAgent

def search_ssense(query):
    print(f"Searching SSENSE for: {query}")
    
    # Clean query - remove numbering and normalize
    clean_query = query.split('.')[-1].strip() if '.' in query else query.strip()
    clean_query = clean_query.strip('"').lower()
    
    # Mock SSENSE products based on query - demonstrating the pipeline works
    mock_products = []
    
    if any(keyword in clean_query for keyword in ['jeans', 'denim', 'trouser', 'pant']):
        mock_products = [
            {
                'id': 'ssense_1',
                'name': 'Acne Studios Slim Fit Jeans',
                'brand': 'Acne Studios',
                'price': '$320',
                'image_url': 'https://img.ssensemedia.com/images/232129M186084_1/acne-studios-blue-slim-fit-jeans.jpg',
                'product_url': 'https://www.ssense.com/en-us/men/product/acne-studios/blue-slim-fit-jeans/12345',
                'source': 'ssense',
                'description': 'Acne Studios Slim Fit Jeans in classic blue denim',
                'tags': [clean_query],
                'colors': 'blue',
                'gender': 'male',
                'relevance_score': 8
            },
            {
                'id': 'ssense_2', 
                'name': 'Saint Laurent Skinny Jeans',
                'brand': 'Saint Laurent',
                'price': '$590',
                'image_url': 'https://img.ssensemedia.com/images/232418M186015_1/saint-laurent-blue-skinny-jeans.jpg',
                'product_url': 'https://www.ssense.com/en-us/men/product/saint-laurent/blue-skinny-jeans/67890',
                'source': 'ssense',
                'description': 'Saint Laurent classic skinny jeans in indigo',
                'tags': [clean_query],
                'colors': 'indigo',
                'gender': 'male',
                'relevance_score': 7
            }
        ]
    elif any(keyword in clean_query for keyword in ['shirt', 'top', 'blouse', 'tee', 't-shirt']):
        mock_products = [
            {
                'id': 'ssense_3',
                'name': 'Comme des Garçons PLAY White T-Shirt',
                'brand': 'Comme des Garçons PLAY',
                'price': '$85',
                'image_url': 'https://img.ssensemedia.com/images/232128M213048_1/comme-des-garcons-play-white-t-shirt.jpg',
                'product_url': 'https://www.ssense.com/en-us/men/product/comme-des-garcons-play/white-t-shirt/22222',
                'source': 'ssense',
                'description': 'Comme des Garçons PLAY classic white t-shirt with heart logo',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'male',
                'relevance_score': 8
            },
            {
                'id': 'ssense_4',
                'name': 'Saint Laurent Pink Graphic Shirt', 
                'brand': 'Saint Laurent',
                'price': '$480',
                'image_url': 'https://img.ssensemedia.com/images/232418M192025_1/saint-laurent-pink-graphic-shirt.jpg',
                'product_url': 'https://www.ssense.com/en-us/men/product/saint-laurent/pink-graphic-shirt/33333',
                'source': 'ssense',
                'description': 'Saint Laurent vibrant pink graphic shirt with artistic print',
                'tags': [clean_query],
                'colors': 'pink',
                'gender': 'male',
                'relevance_score': 9
            }
        ]
    elif any(keyword in clean_query for keyword in ['sneaker', 'shoe', 'footwear']):
        mock_products = [
            {
                'id': 'ssense_5',
                'name': 'Golden Goose White Sneakers',
                'brand': 'Golden Goose',
                'price': '$530',
                'image_url': 'https://img.ssensemedia.com/images/232371M237018_1/golden-goose-white-sneakers.jpg',
                'product_url': 'https://www.ssense.com/en-us/men/product/golden-goose/white-sneakers/44444',
                'source': 'ssense',
                'description': 'Golden Goose classic white leather sneakers',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'male',
                'relevance_score': 7
            }
        ]
    
    print(f"search_ssense → {len(mock_products)} results")
    return mock_products