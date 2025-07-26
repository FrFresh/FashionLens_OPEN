"""
SSENSE Web Scraping Agent - Extracts fashion products from SSENSE.com
"""
import requests
from bs4 import BeautifulSoup
import time
import random
from typing import List, Dict, Any, Optional
from fake_useragent import UserAgent
from dataclasses import dataclass

@dataclass
class SsenseProduct:
    """Represents a product scraped from SSENSE"""
    title: str
    brand: str
    price: str
    image_url: str
    product_url: str
    colors: List[str]
    description: str = ""
    availability: str = "in_stock"

class SsenseAgent:
    """Web scraping agent for SSENSE fashion retailer"""
    
    def __init__(self):
        self.base_url = "https://www.ssense.com"
        self.search_url = f"{self.base_url}/en-us/search"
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
        self.min_delay = 1.0
        self.max_delay = 3.0
    
    def _get_random_headers(self) -> Dict[str, str]:
        """Generate random headers to avoid detection"""
        return {
            'User-Agent': self.ua.random,
            'Referer': self.base_url,
        }
    
    def _delay_request(self):
        """Add random delay between requests"""
        delay = random.uniform(self.min_delay, self.max_delay)
        time.sleep(delay)
    
    def search_products(self, query: str, gender: str = "unisex", max_results: int = 20) -> List[SsenseProduct]:
        """
        Search for products on SSENSE
        
        Args:
            query: Search query string
            gender: Gender filter ("men", "women", "unisex")
            max_results: Maximum number of products to return
        
        Returns:
            List of SsenseProduct objects
        """
        print(f"[SsenseAgent] Searching for '{query}' (gender: {gender})")
        
        try:
            # Build search parameters
            params = {
                'q': query,
            }
            
            # Add gender filter if specified
            if gender == "men":
                params['gender'] = 'men'
            elif gender == "women":
                params['gender'] = 'women'
            
            # Make request with random headers
            headers = self._get_random_headers()
            response = self.session.get(
                self.search_url,
                params=params,
                headers=headers,
                timeout=15
            )
            
            if response.status_code != 200:
                print(f"[SsenseAgent] Search failed with status {response.status_code}")
                return []
            
            # Parse the response
            soup = BeautifulSoup(response.content, 'html.parser')
            products = self._parse_search_results(soup, max_results)
            
            print(f"[SsenseAgent] Found {len(products)} products")
            return products
            
        except Exception as e:
            print(f"[SsenseAgent] Search error: {str(e)}")
            return []
    
    def _parse_search_results(self, soup: BeautifulSoup, max_results: int) -> List[SsenseProduct]:
        """Parse search results from SSENSE HTML"""
        products = []
        
        # SSENSE uses different selectors, we'll try multiple patterns
        product_selectors = [
            'div[data-testid="product-card"]',
            '.product-tile',
            '.plp-products__product',
            'article.product-tile'
        ]
        
        product_elements = []
        for selector in product_selectors:
            elements = soup.select(selector)
            if elements:
                product_elements = elements
                break
        
        if not product_elements:
            # Fallback: look for any product-like containers
            product_elements = soup.find_all('div', class_=lambda x: x and 'product' in x.lower())
        
        for element in product_elements[:max_results]:
            try:
                product = self._extract_product_data(element)
                if product:
                    products.append(product)
            except Exception as e:
                print(f"[SsenseAgent] Error parsing product: {str(e)}")
                continue
        
        return products
    
    def _extract_product_data(self, element) -> Optional[SsenseProduct]:
        """Extract product data from a single product element"""
        try:
            # Try multiple selectors for each field
            title = self._extract_text(element, [
                'h3',
                '.product-tile__name',
                '[data-testid="product-name"]',
                '.plp-products__product-name'
            ])
            
            brand = self._extract_text(element, [
                '.product-tile__brand',
                '[data-testid="product-brand"]',
                '.plp-products__product-brand',
                '.brand-name'
            ])
            
            price = self._extract_text(element, [
                '.product-tile__price',
                '[data-testid="product-price"]',
                '.plp-products__price',
                '.price'
            ])
            
            # Extract image URL
            image_url = self._extract_image_url(element)
            
            # Extract product URL
            product_url = self._extract_product_url(element)
            
            # Skip if essential fields are missing
            if not title or not price or not image_url:
                return None
            
            # Extract colors (if available)
            colors = self._extract_colors(element)
            
            return SsenseProduct(
                title=title.strip(),
                brand=brand.strip() if brand else "SSENSE",
                price=price.strip(),
                image_url=image_url,
                product_url=product_url,
                colors=colors,
                description=""
            )
            
        except Exception as e:
            print(f"[SsenseAgent] Product extraction error: {str(e)}")
            return None
    
    def _extract_text(self, element, selectors: List[str]) -> str:
        """Extract text using multiple selector fallbacks"""
        for selector in selectors:
            found = element.select_one(selector)
            if found and found.get_text(strip=True):
                return found.get_text(strip=True)
        return ""
    
    def _extract_image_url(self, element) -> str:
        """Extract product image URL"""
        img_selectors = [
            'img[data-testid="product-image"]',
            '.product-tile__image img',
            '.plp-products__product-image img',
            'img'
        ]
        
        for selector in img_selectors:
            img = element.select_one(selector)
            if img:
                # Try different image attributes
                for attr in ['data-src', 'src', 'data-original']:
                    url = img.get(attr)
                    if url:
                        # Ensure absolute URL
                        if url.startswith('//'):
                            return f"https:{url}"
                        elif url.startswith('/'):
                            return f"{self.base_url}{url}"
                        elif not url.startswith('http'):
                            continue
                        return url
        return ""
    
    def _extract_product_url(self, element) -> str:
        """Extract product page URL"""
        link_selectors = [
            'a[data-testid="product-link"]',
            '.product-tile__link',
            'a',
            'h3 a'
        ]
        
        for selector in link_selectors:
            link = element.select_one(selector)
            if link and link.get('href'):
                href = link.get('href')
                if href.startswith('/'):
                    return f"{self.base_url}{href}"
                elif href.startswith('http'):
                    return href
        
        return f"{self.base_url}/en-us"
    
    def _extract_colors(self, element) -> List[str]:
        """Extract available colors for the product"""
        colors = []
        
        # Look for color swatches or color text
        color_selectors = [
            '.product-tile__colors .color',
            '[data-testid="color-option"]',
            '.color-swatch'
        ]
        
        for selector in color_selectors:
            color_elements = element.select(selector)
            for color_el in color_elements:
                color_text = color_el.get_text(strip=True)
                if color_text:
                    colors.append(color_text)
                
                # Also check for color in data attributes
                for attr in ['data-color', 'title', 'alt']:
                    color_attr = color_el.get(attr)
                    if color_attr:
                        colors.append(color_attr)
        
        return list(set(colors))  # Remove duplicates
    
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
                'materials': self._extract_materials(soup),
                'care_instructions': self._extract_care_instructions(soup),
                'sizes': self._extract_sizes(soup),
                'colors': self._extract_available_colors(soup)
            }
            
            return details
            
        except Exception as e:
            print(f"[SsenseAgent] Product details error: {str(e)}")
            return {}
    
    def _extract_description(self, soup: BeautifulSoup) -> str:
        """Extract product description from product page"""
        desc_selectors = [
            '.product-details__description',
            '[data-testid="product-description"]',
            '.product-description',
            '.description'
        ]
        
        for selector in desc_selectors:
            desc = soup.select_one(selector)
            if desc:
                return desc.get_text(strip=True)
        
        return ""
    
    def _extract_materials(self, soup: BeautifulSoup) -> List[str]:
        """Extract material information"""
        materials = []
        material_selectors = [
            '.product-details__materials',
            '[data-testid="product-materials"]',
            '.materials'
        ]
        
        for selector in material_selectors:
            material_section = soup.select_one(selector)
            if material_section:
                material_text = material_section.get_text(strip=True)
                # Split and clean material list
                materials = [m.strip() for m in material_text.split(',') if m.strip()]
                break
        
        return materials
    
    def _extract_care_instructions(self, soup: BeautifulSoup) -> List[str]:
        """Extract care instructions"""
        care_selectors = [
            '.product-details__care',
            '[data-testid="care-instructions"]',
            '.care-instructions'
        ]
        
        for selector in care_selectors:
            care_section = soup.select_one(selector)
            if care_section:
                care_text = care_section.get_text(strip=True)
                return [c.strip() for c in care_text.split('.') if c.strip()]
        
        return []
    
    def _extract_sizes(self, soup: BeautifulSoup) -> List[str]:
        """Extract available sizes"""
        size_selectors = [
            '.product-sizes .size-option',
            '[data-testid="size-option"]',
            '.size-selector option'
        ]
        
        sizes = []
        for selector in size_selectors:
            size_elements = soup.select(selector)
            for size_el in size_elements:
                size_text = size_el.get_text(strip=True)
                if size_text and size_text not in ['Select Size', 'Size']:
                    sizes.append(size_text)
        
        return sizes
    
    def _extract_available_colors(self, soup: BeautifulSoup) -> List[str]:
        """Extract all available colors from product page"""
        color_selectors = [
            '.product-colors .color-option',
            '[data-testid="color-option"]',
            '.color-selector .color'
        ]
        
        colors = []
        for selector in color_selectors:
            color_elements = soup.select(selector)
            for color_el in color_elements:
                color_text = color_el.get('title') or color_el.get_text(strip=True)
                if color_text:
                    colors.append(color_text)
        
        return colors

# Example usage and testing
if __name__ == "__main__":
    agent = SsenseAgent()
    
    # Test search functionality
    test_queries = [
        ("oversized black hoodie", "unisex"),
        ("white minimalist sneakers", "men"),
        ("midi dress navy", "women")
    ]
    
    for query, gender in test_queries:
        print(f"\n=== Testing: {query} ({gender}) ===")
        products = agent.search_products(query, gender, max_results=5)
        
        for i, product in enumerate(products, 1):
            print(f"{i}. {product.brand} - {product.title}")
            print(f"   Price: {product.price}")
            print(f"   URL: {product.product_url}")
            print(f"   Colors: {product.colors}")