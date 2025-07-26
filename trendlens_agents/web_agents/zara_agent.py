"""
Zara Web Scraping Agent - Extracts fashion products from Zara.com
"""
import requests
from bs4 import BeautifulSoup
import time
import random
import json
from typing import List, Dict, Any, Optional
from fake_useragent import UserAgent
from dataclasses import dataclass

@dataclass
class ZaraProduct:
    """Represents a product scraped from Zara"""
    title: str
    brand: str = "Zara"
    price: str = ""
    image_url: str = ""
    product_url: str = ""
    colors: List[str] = None
    description: str = ""
    availability: str = "in_stock"
    
    def __post_init__(self):
        if self.colors is None:
            self.colors = []

class ZaraAgent:
    """Web scraping agent for Zara fashion retailer"""
    
    def __init__(self):
        self.base_url = "https://www.zara.com"
        # Zara uses different regional sites, defaulting to US
        self.regional_url = "https://www.zara.com/us"
        self.search_url = f"{self.regional_url}/en/search"
        self.ua = UserAgent()
        
        # Request configuration
        self.session = requests.Session()
        self.session.headers.update({
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
        })
        
        # Rate limiting
        self.min_delay = 1.5
        self.max_delay = 4.0
    
    def _get_random_headers(self) -> Dict[str, str]:
        """Generate random headers to avoid detection"""
        return {
            'User-Agent': self.ua.random,
            'Referer': self.regional_url,
        }
    
    def _delay_request(self):
        """Add random delay between requests"""
        delay = random.uniform(self.min_delay, self.max_delay)
        time.sleep(delay)
    
    def search_products(self, query: str, gender: str = "unisex", max_results: int = 20) -> List[ZaraProduct]:
        """
        Search for products on Zara
        
        Args:
            query: Search query string
            gender: Gender filter ("men", "women", "unisex")
            max_results: Maximum number of products to return
        
        Returns:
            List of ZaraProduct objects
        """
        print(f"[ZaraAgent] Searching for '{query}' (gender: {gender})")
        
        try:
            # Build search parameters
            params = {
                'searchTerm': query,
            }
            
            # Modify URL based on gender preference
            search_url = self._get_gendered_search_url(gender)
            
            # Make request with random headers
            headers = self._get_random_headers()
            self._delay_request()
            
            response = self.session.get(
                search_url,
                params=params,
                headers=headers,
                timeout=15
            )
            
            if response.status_code != 200:
                print(f"[ZaraAgent] Search failed with status {response.status_code}")
                return []
            
            # Parse the response
            soup = BeautifulSoup(response.content, 'html.parser')
            products = self._parse_search_results(soup, max_results)
            
            # Filter by gender if needed
            if gender != "unisex":
                products = self._filter_by_gender(products, gender)
            
            print(f"[ZaraAgent] Found {len(products)} products")
            return products
            
        except Exception as e:
            print(f"[ZaraAgent] Search error: {str(e)}")
            return []
    
    def _get_gendered_search_url(self, gender: str) -> str:
        """Get gender-specific search URL"""
        if gender == "men":
            return f"{self.regional_url}/en/man-search"
        elif gender == "women":
            return f"{self.regional_url}/en/woman-search"
        else:
            return self.search_url
    
    def _parse_search_results(self, soup: BeautifulSoup, max_results: int) -> List[ZaraProduct]:
        """Parse search results from Zara HTML"""
        products = []
        
        # Zara frequently changes their class names, try multiple patterns
        product_selectors = [
            '.product-list-item',
            '.product-grid-product',
            '.product._product',
            '[data-testid="product"]',
            '.product-item',
            'li[data-productid]'
        ]
        
        product_elements = []
        for selector in product_selectors:
            elements = soup.select(selector)
            if elements:
                product_elements = elements
                print(f"[ZaraAgent] Found products using selector: {selector}")
                break
        
        if not product_elements:
            # Fallback: look for any product-like containers
            product_elements = soup.find_all('li', class_=lambda x: x and 'product' in x.lower())
            if not product_elements:
                product_elements = soup.find_all('div', class_=lambda x: x and 'product' in x.lower())
        
        print(f"[ZaraAgent] Found {len(product_elements)} product elements to parse")
        
        for element in product_elements[:max_results]:
            try:
                product = self._extract_product_data(element)
                if product and product.title:  # Only add if title exists
                    products.append(product)
            except Exception as e:
                print(f"[ZaraAgent] Error parsing product: {str(e)}")
                continue
        
        return products
    
    def _extract_product_data(self, element) -> Optional[ZaraProduct]:
        """Extract product data from a single product element"""
        try:
            # Try multiple selectors for title
            title = self._extract_text(element, [
                '.product-name',
                '.product-link',
                'a[data-testid="product-link"]',
                '.product-title',
                'h3',
                'h4',
                '.name'
            ])
            
            # Extract price
            price = self._extract_text(element, [
                '.price',
                '.product-price',
                '.money-amount',
                '[data-testid="price"]',
                '.price-current',
                '.current-price'
            ])
            
            # Extract image URL
            image_url = self._extract_image_url(element)
            
            # Extract product URL
            product_url = self._extract_product_url(element)
            
            # Skip if essential fields are missing
            if not title:
                return None
            
            # Extract colors (if available)
            colors = self._extract_colors(element)
            
            return ZaraProduct(
                title=title.strip(),
                brand="Zara",
                price=price.strip() if price else "Price not available",
                image_url=image_url,
                product_url=product_url,
                colors=colors,
                description=""
            )
            
        except Exception as e:
            print(f"[ZaraAgent] Product extraction error: {str(e)}")
            return None
    
    def _extract_text(self, element, selectors: List[str]) -> str:
        """Extract text using multiple selector fallbacks"""
        for selector in selectors:
            found = element.select_one(selector)
            if found and found.get_text(strip=True):
                return found.get_text(strip=True)
        
        # Last resort: try to get text from the element itself
        text = element.get_text(strip=True)
        if text and len(text) < 200:  # Reasonable title length
            return text
            
        return ""
    
    def _extract_image_url(self, element) -> str:
        """Extract product image URL"""
        img_selectors = [
            'img.media-image',
            '.product-image img',
            'img[data-testid="product-image"]',
            '.image img',
            'img'
        ]
        
        for selector in img_selectors:
            img = element.select_one(selector)
            if img:
                # Try different image attributes
                for attr in ['data-src', 'src', 'data-original', 'data-lazy']:
                    url = img.get(attr)
                    if url and url != 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7':
                        # Ensure absolute URL
                        if url.startswith('//'):
                            return f"https:{url}"
                        elif url.startswith('/'):
                            return f"{self.base_url}{url}"
                        elif url.startswith('http'):
                            return url
        return ""
    
    def _extract_product_url(self, element) -> str:
        """Extract product page URL"""
        link_selectors = [
            'a.product-link',
            'a[data-testid="product-link"]',
            '.product-name a',
            'a',
            'h3 a',
            'h4 a'
        ]
        
        for selector in link_selectors:
            link = element.select_one(selector)
            if link and link.get('href'):
                href = link.get('href')
                if href.startswith('/'):
                    return f"{self.regional_url}{href}"
                elif href.startswith('http'):
                    return href
        
        return f"{self.regional_url}"
    
    def _extract_colors(self, element) -> List[str]:
        """Extract available colors for the product"""
        colors = []
        
        # Look for color swatches or color information
        color_selectors = [
            '.color-picker .color',
            '.product-colors .color',
            '[data-testid="color-option"]',
            '.color-swatch',
            '.colors .color'
        ]
        
        for selector in color_selectors:
            color_elements = element.select(selector)
            for color_el in color_elements:
                # Check various attributes for color information
                for attr in ['title', 'data-color', 'alt', 'aria-label']:
                    color_text = color_el.get(attr)
                    if color_text and color_text.lower() not in ['color', 'colours']:
                        colors.append(color_text)
                
                # Also check text content
                color_text = color_el.get_text(strip=True)
                if color_text and len(color_text) < 30:  # Reasonable color name length
                    colors.append(color_text)
        
        return list(set(colors))  # Remove duplicates
    
    def _filter_by_gender(self, products: List[ZaraProduct], gender: str) -> List[ZaraProduct]:
        """Filter products by gender based on title analysis"""
        filtered = []
        
        for product in products:
            title_lower = product.title.lower()
            
            if gender == "men":
                # Keep if likely men's item or unisex
                if any(word in title_lower for word in ['men', 'man', 'masculine', 'him']):
                    filtered.append(product)
                elif not any(word in title_lower for word in ['women', 'woman', 'feminine', 'her', 'dress', 'bra', 'skirt']):
                    # Keep unisex items
                    filtered.append(product)
            
            elif gender == "women":
                # Keep if likely women's item or unisex
                if any(word in title_lower for word in ['women', 'woman', 'feminine', 'her', 'dress', 'bra', 'skirt']):
                    filtered.append(product)
                elif not any(word in title_lower for word in ['men', 'man', 'masculine', 'him']):
                    # Keep unisex items
                    filtered.append(product)
        
        return filtered
    
    def get_product_details(self, product_url: str) -> Dict[str, Any]:
        """
        Get detailed information about a specific product
        
        Args:
            product_url: URL of the product page
        
        Returns:
            Dictionary with detailed product information
        """
        try:
            self._delay_request()
            
            headers = self._get_random_headers()
            response = self.session.get(product_url, headers=headers, timeout=15)
            
            if response.status_code != 200:
                return {}
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Extract detailed information
            details = {
                'description': self._extract_description(soup),
                'composition': self._extract_composition(soup),
                'care_instructions': self._extract_care_instructions(soup),
                'sizes': self._extract_sizes(soup),
                'colors': self._extract_available_colors(soup),
                'price_details': self._extract_price_details(soup)
            }
            
            return details
            
        except Exception as e:
            print(f"[ZaraAgent] Product details error: {str(e)}")
            return {}
    
    def _extract_description(self, soup: BeautifulSoup) -> str:
        """Extract product description from product page"""
        desc_selectors = [
            '.product-detail-description',
            '.expandable-content .text',
            '[data-testid="product-description"]',
            '.product-description',
            '.description'
        ]
        
        for selector in desc_selectors:
            desc = soup.select_one(selector)
            if desc:
                return desc.get_text(strip=True)
        
        return ""
    
    def _extract_composition(self, soup: BeautifulSoup) -> List[str]:
        """Extract material composition"""
        comp_selectors = [
            '.product-detail-composition',
            '.composition',
            '[data-testid="composition"]'
        ]
        
        for selector in comp_selectors:
            comp_section = soup.select_one(selector)
            if comp_section:
                comp_text = comp_section.get_text(strip=True)
                # Split and clean composition list
                return [c.strip() for c in comp_text.split('\n') if c.strip()]
        
        return []
    
    def _extract_care_instructions(self, soup: BeautifulSoup) -> List[str]:
        """Extract care instructions"""
        care_selectors = [
            '.product-detail-care',
            '.care-instructions',
            '[data-testid="care-instructions"]'
        ]
        
        for selector in care_selectors:
            care_section = soup.select_one(selector)
            if care_section:
                care_text = care_section.get_text(strip=True)
                return [c.strip() for c in care_text.split('\n') if c.strip()]
        
        return []
    
    def _extract_sizes(self, soup: BeautifulSoup) -> List[str]:
        """Extract available sizes"""
        size_selectors = [
            '.product-detail-size-selector .size',
            '.size-selector .size',
            '[data-testid="size-option"]'
        ]
        
        sizes = []
        for selector in size_selectors:
            size_elements = soup.select(selector)
            for size_el in size_elements:
                size_text = size_el.get_text(strip=True)
                if size_text and size_text not in ['Select Size', 'Size', 'ONE SIZE']:
                    sizes.append(size_text)
        
        return sizes
    
    def _extract_available_colors(self, soup: BeautifulSoup) -> List[str]:
        """Extract all available colors from product page"""
        color_selectors = [
            '.product-colors .color',
            '.color-picker .color',
            '[data-testid="color-option"]'
        ]
        
        colors = []
        for selector in color_selectors:
            color_elements = soup.select(selector)
            for color_el in color_elements:
                color_text = color_el.get('title') or color_el.get('aria-label') or color_el.get_text(strip=True)
                if color_text and color_text.lower() not in ['color', 'colours']:
                    colors.append(color_text)
        
        return colors
    
    def _extract_price_details(self, soup: BeautifulSoup) -> Dict[str, str]:
        """Extract detailed price information"""
        price_details = {}
        
        # Current price
        current_price = soup.select_one('.price-current, .current-price, .price')
        if current_price:
            price_details['current'] = current_price.get_text(strip=True)
        
        # Original price (if on sale)
        original_price = soup.select_one('.price-old, .original-price, .crossed-out-price')
        if original_price:
            price_details['original'] = original_price.get_text(strip=True)
        
        return price_details

# Example usage and testing
if __name__ == "__main__":
    agent = ZaraAgent()
    
    # Test search functionality
    test_queries = [
        ("black hoodie", "men"),
        ("midi dress", "women"),
        ("white sneakers", "unisex")
    ]
    
    for query, gender in test_queries:
        print(f"\n=== Testing: {query} ({gender}) ===")
        products = agent.search_products(query, gender, max_results=5)
        
        for i, product in enumerate(products, 1):
            print(f"{i}. {product.brand} - {product.title}")
            print(f"   Price: {product.price}")
            print(f"   URL: {product.product_url}")
            print(f"   Colors: {product.colors}")