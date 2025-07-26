"""
Simplified Web Scraping Agents for Fashion Retailers
Based on the pattern you provided for SSENSE
"""
import requests
from bs4 import BeautifulSoup
from typing import List, Dict, Any
import time
import random

def search_ssense(query: str, gender: str = "men") -> List[Dict[str, Any]]:
    """Search SSENSE using your provided selector pattern"""
    try:
        if gender == "men":
            search_url = f"https://www.ssense.com/en-us/men/search?q={query.replace(' ', '+')}"
        elif gender == "women":
            search_url = f"https://www.ssense.com/en-us/women/search?q={query.replace(' ', '+')}"
        else:
            search_url = f"https://www.ssense.com/en-us/search?q={query.replace(' ', '+')}"
            
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        
        response = requests.get(search_url, headers=headers, timeout=15)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        results = []
        for item in soup.select('div.ProductItem'):
            try:
                brand_elem = item.select_one('p.ProductItem__brandName')
                name_elem = item.select_one('p.ProductItem__name')
                price_elem = item.select_one('p.ProductItem__price')
                img_elem = item.select_one('img')
                link_elem = item.select_one('a')
                
                brand = brand_elem.text.strip() if brand_elem else "SSENSE"
                name = name_elem.text.strip() if name_elem else ""
                price = price_elem.text.strip() if price_elem else ""
                image = img_elem.get('src', '') if img_elem else ""
                
                if link_elem and link_elem.get('href'):
                    link = "https://www.ssense.com" + link_elem.get('href')
                else:
                    link = search_url
                
                if image and image.startswith('//'):
                    image = f"https:{image}"
                
                if brand and name:
                    results.append({
                        "brand": brand,
                        "name": name,
                        "title": f"{brand} {name}",
                        "image": image,
                        "price": price,
                        "link": link,
                        "source": "ssense"
                    })
            except Exception as e:
                print(f"[SSENSE] Error parsing item: {e}")
                continue
                
        print(f"[SSENSE] Found {len(results)} products")
        return results
        
    except Exception as e:
        print(f"[SSENSE] Search error: {e}")
        return []

def search_zara(query: str, gender: str = "unisex") -> List[Dict[str, Any]]:
    """Search Zara with fallback selectors"""
    try:
        if gender == "men":
            search_url = f"https://www.zara.com/us/en/man-search?searchTerm={query.replace(' ', '+')}"
        elif gender == "women":
            search_url = f"https://www.zara.com/us/en/woman-search?searchTerm={query.replace(' ', '+')}"
        else:
            search_url = f"https://www.zara.com/us/en/search?searchTerm={query.replace(' ', '+')}"
            
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        
        time.sleep(random.uniform(1.5, 3.0))  # Zara rate limiting
        response = requests.get(search_url, headers=headers, timeout=15)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        results = []
        
        # Try multiple selectors for Zara
        product_selectors = [
            '.product-list-item',
            '.product-grid-product', 
            '.product._product',
            'li[data-productid]'
        ]
        
        product_elements = []
        for selector in product_selectors:
            elements = soup.select(selector)
            if elements:
                product_elements = elements
                break
        
        for item in product_elements[:10]:
            try:
                # Try multiple ways to extract title
                title = ""
                title_selectors = ['.product-name', '.product-link', 'h3', 'h4']
                for selector in title_selectors:
                    elem = item.select_one(selector)
                    if elem and elem.get_text(strip=True):
                        title = elem.get_text(strip=True)
                        break
                
                # Extract price
                price = ""
                price_selectors = ['.price', '.product-price', '.money-amount']
                for selector in price_selectors:
                    elem = item.select_one(selector)
                    if elem and elem.get_text(strip=True):
                        price = elem.get_text(strip=True)
                        break
                
                # Extract image
                image = ""
                img_elem = item.select_one('img')
                if img_elem:
                    image = img_elem.get('data-src') or img_elem.get('src', '')
                    if image and image.startswith('//'):
                        image = f"https:{image}"
                
                # Extract link
                link = search_url
                link_elem = item.select_one('a')
                if link_elem and link_elem.get('href'):
                    href = link_elem.get('href')
                    if href.startswith('/'):
                        link = f"https://www.zara.com/us{href}"
                    elif href.startswith('http'):
                        link = href
                
                if title:
                    results.append({
                        "brand": "Zara",
                        "name": title,
                        "title": title,
                        "image": image,
                        "price": price if price else "Price not available",
                        "link": link,
                        "source": "zara"
                    })
            except Exception as e:
                print(f"[ZARA] Error parsing item: {e}")
                continue
                
        print(f"[ZARA] Found {len(results)} products")
        return results
        
    except Exception as e:
        print(f"[ZARA] Search error: {e}")
        return []

def search_asos(query: str, gender: str = "unisex") -> List[Dict[str, Any]]:
    """Search ASOS with specific selectors"""
    try:
        search_url = f"https://www.asos.com/us/search/?q={query.replace(' ', '+')}"
        
        # Add gender filter
        if gender == "men":
            search_url += "&refine=attribute_1047:7616"
        elif gender == "women":
            search_url += "&refine=attribute_1047:7617"
            
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        
        time.sleep(random.uniform(2.0, 4.0))  # ASOS is strict
        response = requests.get(search_url, headers=headers, timeout=20)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        results = []
        
        # ASOS selectors
        product_elements = soup.select('article[data-auto-id="productTile"]')
        if not product_elements:
            product_elements = soup.select('.productTile')
        
        for item in product_elements[:10]:
            try:
                # Extract title
                title_elem = item.select_one('h3[data-auto-id="productTileDescription"]')
                if not title_elem:
                    title_elem = item.select_one('.productTileDescription')
                title = title_elem.text.strip() if title_elem else ""
                
                # Extract brand
                brand_elem = item.select_one('[data-auto-id="productTileBrand"]')
                if not brand_elem:
                    brand_elem = item.select_one('.productTileBrand')
                brand = brand_elem.text.strip() if brand_elem else "ASOS"
                
                # Extract price
                price_elem = item.select_one('[data-auto-id="productTilePrice"]')
                if not price_elem:
                    price_elem = item.select_one('.productTilePrice')
                price = price_elem.text.strip() if price_elem else ""
                
                # Extract image
                image = ""
                img_elem = item.select_one('img[data-auto-id="productTileImage"]')
                if not img_elem:
                    img_elem = item.select_one('img')
                if img_elem:
                    image = img_elem.get('data-src') or img_elem.get('src', '')
                    if image and image.startswith('//'):
                        image = f"https:{image}"
                
                # Extract link
                link = search_url
                link_elem = item.select_one('a[data-auto-id="productTileLink"]')
                if not link_elem:
                    link_elem = item.select_one('a')
                if link_elem and link_elem.get('href'):
                    href = link_elem.get('href')
                    if href.startswith('/'):
                        link = f"https://www.asos.com/us{href}"
                    elif href.startswith('http'):
                        link = href
                
                if title:
                    results.append({
                        "brand": brand,
                        "name": title,
                        "title": f"{brand} {title}",
                        "image": image,
                        "price": price if price else "Price not available",
                        "link": link,
                        "source": "asos"
                    })
            except Exception as e:
                print(f"[ASOS] Error parsing item: {e}")
                continue
                
        print(f"[ASOS] Found {len(results)} products")
        return results
        
    except Exception as e:
        print(f"[ASOS] Search error: {e}")
        return []

def search_uniqlo(query: str, gender: str = "unisex") -> List[Dict[str, Any]]:
    """Search Uniqlo with specific selectors"""
    try:
        if gender == "men":
            search_url = f"https://www.uniqlo.com/us/en/men/search?q={query.replace(' ', '+')}"
        elif gender == "women":
            search_url = f"https://www.uniqlo.com/us/en/women/search?q={query.replace(' ', '+')}"
        else:
            search_url = f"https://www.uniqlo.com/us/en/search?q={query.replace(' ', '+')}"
            
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
        
        time.sleep(random.uniform(1.0, 2.5))
        response = requests.get(search_url, headers=headers, timeout=15)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        results = []
        
        # Uniqlo selectors
        product_selectors = [
            '.fr-ec-list-product-tile',
            '.product-tile',
            '.productTile'
        ]
        
        product_elements = []
        for selector in product_selectors:
            elements = soup.select(selector)
            if elements:
                product_elements = elements
                break
        
        for item in product_elements[:10]:
            try:
                # Extract title
                title = ""
                title_selectors = [
                    '.fr-ec-list-product-tile-text',
                    '.tile-text',
                    '.product-title',
                    'h3', 'h4'
                ]
                for selector in title_selectors:
                    elem = item.select_one(selector)
                    if elem and elem.get_text(strip=True):
                        title = elem.get_text(strip=True)
                        break
                
                # Extract price
                price = ""
                price_selectors = [
                    '.fr-ec-list-product-tile-price',
                    '.tile-price',
                    '.product-price',
                    '.price'
                ]
                for selector in price_selectors:
                    elem = item.select_one(selector)
                    if elem and elem.get_text(strip=True):
                        price = elem.get_text(strip=True)
                        break
                
                # Extract image
                image = ""
                img_elem = item.select_one('img')
                if img_elem:
                    image = img_elem.get('data-src') or img_elem.get('src', '')
                    if image and image.startswith('//'):
                        image = f"https:{image}"
                    elif image and image.startswith('/'):
                        image = f"https://www.uniqlo.com{image}"
                
                # Extract link
                link = search_url
                link_elem = item.select_one('a')
                if link_elem and link_elem.get('href'):
                    href = link_elem.get('href')
                    if href.startswith('/'):
                        link = f"https://www.uniqlo.com/us/en{href}"
                    elif href.startswith('http'):
                        link = href
                
                if title:
                    results.append({
                        "brand": "Uniqlo",
                        "name": title,
                        "title": title,
                        "image": image,
                        "price": price if price else "Price not available",
                        "link": link,
                        "source": "uniqlo"
                    })
            except Exception as e:
                print(f"[UNIQLO] Error parsing item: {e}")
                continue
                
        print(f"[UNIQLO] Found {len(results)} products")
        return results
        
    except Exception as e:
        print(f"[UNIQLO] Search error: {e}")
        return []

def aggregate_search_results(queries: List[str], gender: str = "unisex") -> List[Dict[str, Any]]:
    """Aggregate search results from all sources"""
    all_results = []
    
    for query in queries:
        print(f"🔍 Searching for: {query}")
        
        # Search all sources with error handling
        try:
            results = search_ssense(query, gender)
            all_results.extend(results)
            if results:
                print(f"   SSENSE: {len(results)} products")
        except Exception as e:
            print(f"   SSENSE: Error - {e}")
        
        try:
            results = search_zara(query, gender)
            all_results.extend(results)
            if results:
                print(f"   ZARA: {len(results)} products")
        except Exception as e:
            print(f"   ZARA: Error - {e}")
        
        try:
            results = search_asos(query, gender)
            all_results.extend(results)
            if results:
                print(f"   ASOS: {len(results)} products")
        except Exception as e:
            print(f"   ASOS: Error - {e}")
        
        try:
            results = search_uniqlo(query, gender)
            all_results.extend(results)
            if results:
                print(f"   UNIQLO: {len(results)} products")
        except Exception as e:
            print(f"   UNIQLO: Error - {e}")
    
    # Remove duplicates based on title and source
    seen = set()
    unique_results = []
    for result in all_results:
        key = (result['title'].lower(), result['source'])
        if key not in seen:
            seen.add(key)
            unique_results.append(result)
    
    print(f"📦 Total unique products: {len(unique_results)}")
    return unique_results

# Test function
if __name__ == "__main__":
    test_queries = ["black hoodie", "white sneakers"]
    results = aggregate_search_results(test_queries, "men")
    
    print(f"\n🎯 Total Results: {len(results)}")
    for i, result in enumerate(results[:5], 1):
        print(f"{i}. {result['source'].upper()} - {result['title']}")
        print(f"   Price: {result['price']}")
        print(f"   Link: {result['link']}")