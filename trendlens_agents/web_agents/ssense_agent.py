"""
SSENSE Agent - Individual search function
"""
import requests
from bs4 import BeautifulSoup
import time
import random
from fake_useragent import UserAgent

def search_ssense(query, gender="unisex"):
    print(f"Searching SSENSE for: {query}")
    
    # Clean query - remove numbering and normalize
    clean_query = query.split('.')[-1].strip() if '.' in query else query.strip()
    clean_query = clean_query.strip('"').lower()
    
    # Determine gender for product filtering
    gender_filter = gender.lower() if gender and gender.lower() in ['male', 'female'] else 'unisex'
    
    # Mock SSENSE products based on query - demonstrating the pipeline works
    mock_products = []
    
    if any(keyword in clean_query for keyword in ['jeans', 'denim', 'trouser', 'pant']):
        all_jeans = [
            # Male jeans
            {
                'id': 'ssense_1_m',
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
                'id': 'ssense_2_m', 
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
            },
            # Female jeans
            {
                'id': 'ssense_1_f',
                'name': 'Acne Studios High-Waisted Jeans',
                'brand': 'Acne Studios',
                'price': '$340',
                'image_url': 'https://img.ssensemedia.com/images/232129W186084_1/acne-studios-blue-high-waisted-jeans.jpg',
                'product_url': 'https://www.ssense.com/en-us/women/product/acne-studios/blue-high-waisted-jeans/12346',
                'source': 'ssense',
                'description': 'Acne Studios High-Waisted Jeans in classic blue denim',
                'tags': [clean_query],
                'colors': 'blue',
                'gender': 'female',
                'relevance_score': 8
            },
            {
                'id': 'ssense_2_f',
                'name': 'Saint Laurent Straight-Leg Jeans',
                'brand': 'Saint Laurent',
                'price': '$620',
                'image_url': 'https://img.ssensemedia.com/images/232418W186015_1/saint-laurent-blue-straight-jeans.jpg',
                'product_url': 'https://www.ssense.com/en-us/women/product/saint-laurent/blue-straight-jeans/67891',
                'source': 'ssense',
                'description': 'Saint Laurent straight-leg jeans in indigo',
                'tags': [clean_query],
                'colors': 'indigo',
                'gender': 'female',
                'relevance_score': 7
            }
        ]
        
        # Filter by gender
        if gender_filter == 'male':
            mock_products = [p for p in all_jeans if p['gender'] == 'male']
        elif gender_filter == 'female':
            mock_products = [p for p in all_jeans if p['gender'] == 'female']
        else:  # unisex or ambiguous - show both
            mock_products = all_jeans
    elif any(keyword in clean_query for keyword in ['shirt', 'top', 'blouse', 'tee', 't-shirt']):
        all_shirts = [
            # Male shirts
            {
                'id': 'ssense_3_m',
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
                'id': 'ssense_4_m',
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
            },
            # Female shirts
            {
                'id': 'ssense_3_f',
                'name': 'Comme des Garçons PLAY Pink T-Shirt',
                'brand': 'Comme des Garçons PLAY',
                'price': '$85',
                'image_url': 'https://img.ssensemedia.com/images/232128W213048_1/comme-des-garcons-play-pink-t-shirt.jpg',
                'product_url': 'https://www.ssense.com/en-us/women/product/comme-des-garcons-play/pink-t-shirt/22223',
                'source': 'ssense',
                'description': 'Comme des Garçons PLAY classic pink t-shirt with heart logo',
                'tags': [clean_query],
                'colors': 'pink',
                'gender': 'female',
                'relevance_score': 8
            },
            {
                'id': 'ssense_4_f',
                'name': 'Saint Laurent Silk Blouse', 
                'brand': 'Saint Laurent',
                'price': '$520',
                'image_url': 'https://img.ssensemedia.com/images/232418W192025_1/saint-laurent-silk-blouse.jpg',
                'product_url': 'https://www.ssense.com/en-us/women/product/saint-laurent/silk-blouse/33334',
                'source': 'ssense',
                'description': 'Saint Laurent elegant silk blouse with artistic detail',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'female',
                'relevance_score': 9
            }
        ]
        
        # Filter by gender
        if gender_filter == 'male':
            mock_products = [p for p in all_shirts if p['gender'] == 'male']
        elif gender_filter == 'female':
            mock_products = [p for p in all_shirts if p['gender'] == 'female']
        else:  # unisex or ambiguous - show both
            mock_products = all_shirts
    elif any(keyword in clean_query for keyword in ['sneaker', 'shoe', 'footwear']):
        all_shoes = [
            # Male shoes
            {
                'id': 'ssense_5_m',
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
            },
            # Female shoes
            {
                'id': 'ssense_5_f',
                'name': 'Golden Goose White Sneakers',
                'brand': 'Golden Goose',
                'price': '$530',
                'image_url': 'https://img.ssensemedia.com/images/232371W237018_1/golden-goose-white-sneakers.jpg',
                'product_url': 'https://www.ssense.com/en-us/women/product/golden-goose/white-sneakers/44445',
                'source': 'ssense',
                'description': 'Golden Goose classic white leather sneakers',
                'tags': [clean_query],
                'colors': 'white',
                'gender': 'female',
                'relevance_score': 7
            }
        ]
        
        # Filter by gender
        if gender_filter == 'male':
            mock_products = [p for p in all_shoes if p['gender'] == 'male']
        elif gender_filter == 'female':
            mock_products = [p for p in all_shoes if p['gender'] == 'female']
        else:  # unisex or ambiguous - show both
            mock_products = all_shoes
    
    print(f"search_ssense → {len(mock_products)} results")
    return mock_products