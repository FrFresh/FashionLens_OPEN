"""
ASOS Web Scraping Agent - Extracts fashion products from ASOS.com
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
class AsosProduct:
    """Represents a product scraped from ASOS"""
    title: str
    brand: str = "ASOS"
    price: str = ""
    image_url: str = ""
    product_url: str = ""
    colors: List[str] = None
    description: str = ""
    availability: str = "in_stock"
    
    def __post_init__(self):
        if self.colors is None:
            self.colors = []

class AsosAgent:
    """Web scraping agent for ASOS fashion retailer"""
    
    def __init__(self):
        self.base_url = "https://www.asos.com"
        # ASOS uses regional subdomains, defaulting to US
        self.regional_url = "https://www.asos.com/us"
        self.search_url = f"{self.regional_url}/search/"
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
        
        # Rate limiting - ASOS can be strict
        self.min_delay = 2.0
        self.max_delay = 5.0
    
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
    
    def search_products(self, query: str, gender: str = "unisex", max_results: int = 20) -> List[AsosProduct]:
        """
        Search for products on ASOS
        
        Args:
            query: Search query string
            gender: Gender filter ("men", "women", "unisex")
            max_results: Maximum number of products to return
        
        Returns:
            List of AsosProduct objects
        """
        print(f"[AsosAgent] Searching for '{query}' (gender: {gender})")
        
        try:
            # Build search parameters
            params = {
                'q': query,
            }
            
            # Add gender filter
            if gender == "men":
                params['refine'] = 'attribute_1047:7616'  # Men's category
            elif gender == "women":
                params['refine'] = 'attribute_1047:7617'  # Women's category
            
            # Make request with random headers
            headers = self._get_random_headers()
            self._delay_request()
            
            response = self.session.get(
                self.search_url,
                params=params,
                headers=headers,
                timeout=20
            )
            
            if response.status_code != 200:
                print(f"[AsosAgent] Search failed with status {response.status_code}")
                return []
            
            # Parse the response
            soup = BeautifulSoup(response.content, 'html.parser')
            products = self._parse_search_results(soup, max_results)
            
            print(f"[AsosAgent] Found {len(products)} products")
            return products
            
        except Exception as e:
            print(f"[AsosAgent] Search error: {str(e)}")
            return []
    
    def _parse_search_results(self, soup: BeautifulSoup, max_results: int) -> List[AsosProduct]:
        """Parse search results from ASOS HTML"""
        products = []
        
        # ASOS uses various selectors for product items
        product_selectors = [
            'article[data-auto-id="productTile"]',
            '.productTile',
            'div[data-testid="product-tile"]',
            '.product-tile',
            'article.productTile',
            'div.product'
        ]
        
        product_elements = []
        for selector in product_selectors:
            elements = soup.select(selector)
            if elements:
                product_elements = elements
                print(f"[AsosAgent] Found products using selector: {selector}")
                break
        
        if not product_elements:
            # Fallback: look for any product-like containers
            product_elements = soup.find_all('article', class_=lambda x: x and 'product' in x.lower())
            if not product_elements:
                product_elements = soup.find_all('div', attrs={'data-testid': lambda x: x and 'product' in str(x).lower()})
        
        print(f"[AsosAgent] Found {len(product_elements)} product elements to parse")
        
        for element in product_elements[:max_results]:
            try:
                product = self._extract_product_data(element)
                if product and product.title:
                    products.append(product)
            except Exception as e:
                print(f"[AsosAgent] Error parsing product: {str(e)}")
                continue
        
        return products
    
    def _extract_product_data(self, element) -> Optional[AsosProduct]:
        """Extract product data from a single product element"""
        try:
            # Extract title - ASOS often uses nested structures
            title = self._extract_text(element, [
                'h3[data-auto-id="productTileDescription"]',
                '.productTileDescription',
                'h3',
                'h2',
                '[data-testid="product-title"]',
                '.product-title',
                'a[data-auto-id="productTileLink"]'
            ])
            
            # Extract brand
            brand = self._extract_text(element, [
                '[data-auto-id="productTileBrand"]',
                '.productTileBrand',
                '.brand-name',
                '[data-testid="product-brand"]'
            ])
            
            # Extract price
            price = self._extract_text(element, [
                '[data-auto-id="productTilePrice"]',
                '.productTilePrice',
                '.price',
                '[data-testid="product-price"]',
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
            
            return AsosProduct(
                title=title.strip(),
                brand=brand.strip() if brand else "ASOS",
                price=price.strip() if price else "Price not available",
                image_url=image_url,
                product_url=product_url,
                colors=colors,
                description=""
            )
            
        except Exception as e:
            print(f"[AsosAgent] Product extraction error: {str(e)}")
            return None
    
    def _extract_text(self, element, selectors: List[str]) -> str:
        """Extract text using multiple selector fallbacks"""
        for selector in selectors:
            found = element.select_one(selector)
            if found:
                text = found.get_text(strip=True)
                if text:
                    return text
                # Also check title attribute for links
                title_attr = found.get('title')
                if title_attr:
                    return title_attr
        
        return ""
    
    def _extract_image_url(self, element) -> str:
        """Extract product image URL"""
        img_selectors = [
            'img[data-auto-id="productTileImage"]',
            '.productTileImage img',
            'img[data-testid="product-image"]',
            '.product-image img',
            'img'
        ]
        
        for selector in img_selectors:
            img = element.select_one(selector)
            if img:
                # Try different image attributes
                for attr in ['data-src', 'src', 'data-original']:
                    url = img.get(attr)
                    if url and not url.startswith('data:'):
                        # Handle relative URLs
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
            'a[data-auto-id="productTileLink"]',
            '.productTileLink',
            'a[data-testid="product-link"]',
            'h3 a',
            'h2 a',
            'a'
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
        
        # Look for color information in various places
        color_selectors = [
            '.productTileColours .colour',
            '[data-auto-id="productTileColours"] .colour',
            '.color-swatches .color',
            '[data-testid="color-option"]'
        ]
        
        for selector in color_selectors:
            color_elements = element.select(selector)
            for color_el in color_elements:
                # Check various attributes for color information
                for attr in ['title', 'data-color', 'alt', 'aria-label']:
                    color_text = color_el.get(attr)
                    if color_text:
                        colors.append(color_text)
                
                # Also check background-color in style attribute
                style = color_el.get('style')
                if style and 'background-color' in style:
                    # Extract color name from style if possible
                    colors.append('Color variant available')
        
        # Remove duplicates and return
        return list(set(colors))
    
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
            response = self.session.get(product_url, headers=headers, timeout=20)
            
            if response.status_code != 200:
                return {}
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            # Extract detailed information
            details = {
                'description': self._extract_description(soup),
                'brand_description': self._extract_brand_description(soup),
                'product_details': self._extract_product_details(soup),
                'size_fit': self._extract_size_fit(soup),
                'look_after_me': self._extract_care_instructions(soup),
                'sizes': self._extract_sizes(soup),
                'colors': self._extract_available_colors(soup)
            }
            
            return details
            
        except Exception as e:
            print(f"[AsosAgent] Product details error: {str(e)}")
            return {}
    
    def _extract_description(self, soup: BeautifulSoup) -> str:
        """Extract product description"""
        desc_selectors = [
            '[data-testid="product-description"]',
            '.product-description',
            '#product-description',
            '.pdp-product-description'
        ]
        
        for selector in desc_selectors:
            desc = soup.select_one(selector)
            if desc:
                return desc.get_text(strip=True)
        
        return ""
    
    def _extract_brand_description(self, soup: BeautifulSoup) -> str:
        """Extract brand/about description"""
        brand_selectors = [
            '[data-testid="product-brand-description"]',
            '.brand-description',
            '#brand-description'
        ]
        
        for selector in brand_selectors:
            brand_desc = soup.select_one(selector)
            if brand_desc:
                return brand_desc.get_text(strip=True)
        
        return ""
    
    def _extract_product_details(self, soup: BeautifulSoup) -> List[str]:
        """Extract product details list"""
        details_selectors = [
            '[data-testid="product-details"] li',
            '.product-details li',
            '#product-details li'
        ]
        
        details = []
        for selector in details_selectors:
            detail_items = soup.select(selector)
            for item in detail_items:
                detail_text = item.get_text(strip=True)
                if detail_text:
                    details.append(detail_text)
        
        return details
    
    def _extract_size_fit(self, soup: BeautifulSoup) -> str:
        """Extract size and fit information"""
        size_fit_selectors = [
            '[data-testid="size-and-fit"]',
            '.size-and-fit',
            '#size-and-fit'
        ]
        
        for selector in size_fit_selectors:
            size_fit = soup.select_one(selector)
            if size_fit:
                return size_fit.get_text(strip=True)
        
        return ""
    
    def _extract_care_instructions(self, soup: BeautifulSoup) -> List[str]:
        """Extract care instructions"""
        care_selectors = [
            '[data-testid="look-after-me"] li',
            '.look-after-me li',
            '#look-after-me li',
            '.care-instructions li'
        ]
        
        care_instructions = []
        for selector in care_selectors:
            care_items = soup.select(selector)
            for item in care_items:
                care_text = item.get_text(strip=True)
                if care_text:
                    care_instructions.append(care_text)
        
        return care_instructions
    
    def _extract_sizes(self, soup: BeautifulSoup) -> List[str]:
        """Extract available sizes"""
        size_selectors = [
            '.size-selector option',
            '[data-testid="size-selector"] option',
            '.sizes .size',
            '.product-size .size'
        ]
        
        sizes = []
        for selector in size_selectors:
            size_elements = soup.select(selector)
            for size_el in size_elements:
                size_text = size_el.get_text(strip=True)
                if size_text and size_text not in ['Select Size', 'Please select', '']:
                    sizes.append(size_text)
        
        return sizes
    
    def _extract_available_colors(self, soup: BeautifulSoup) -> List[str]:
        """Extract all available colors from product page"""
        color_selectors = [
            '.colour-selector .colour',
            '[data-testid="colour-selector"] .colour',
            '.product-colours .colour'
        ]
        
        colors = []
        for selector in color_selectors:
            color_elements = soup.select(selector)
            for color_el in color_elements:
                color_text = color_el.get('title') or color_el.get('alt')
                if color_text:
                    colors.append(color_text)
        
        return colors

# Example usage and testing
if __name__ == "__main__":
    agent = AsosAgent()
    
    # Test search functionality
    test_queries = [
        ("oversized hoodie", "men"),
        ("midi dress", "women"),
        ("white sneakers", "unisex")
    ]
    
    for query, gender in test_queries:
        print(f"\n=== Testing: {query} ({gender}) ===")
        products = agent.search_products(query, gender, max_results=3)
        
        for i, product in enumerate(products, 1):
            print(f"{i}. {product.brand} - {product.title}")
            print(f"   Price: {product.price}")
            print(f"   URL: {product.product_url}")
            print(f"   Colors: {product.colors}")