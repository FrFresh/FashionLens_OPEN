"""
Uniqlo Web Scraping Agent - Extracts fashion products from Uniqlo.com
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
class UniqloProduct:
    """Represents a product scraped from Uniqlo"""
    title: str
    brand: str = "Uniqlo"
    price: str = ""
    image_url: str = ""
    product_url: str = ""
    colors: List[str] = None
    description: str = ""
    availability: str = "in_stock"
    
    def __post_init__(self):
        if self.colors is None:
            self.colors = []

class UniqloAgent:
    """Web scraping agent for Uniqlo fashion retailer"""
    
    def __init__(self):
        self.base_url = "https://www.uniqlo.com"
        # Uniqlo uses regional sites, defaulting to US
        self.regional_url = "https://www.uniqlo.com/us/en"
        self.search_url = f"{self.regional_url}/search"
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
            'Referer': self.regional_url,
        }
    
    def _delay_request(self):
        """Add random delay between requests"""
        delay = random.uniform(self.min_delay, self.max_delay)
        time.sleep(delay)
    
    def search_products(self, query: str, gender: str = "unisex", max_results: int = 20) -> List[UniqloProduct]:
        """
        Search for products on Uniqlo
        
        Args:
            query: Search query string
            gender: Gender filter ("men", "women", "unisex")
            max_results: Maximum number of products to return
        
        Returns:
            List of UniqloProduct objects
        """
        print(f"[UniqloAgent] Searching for '{query}' (gender: {gender})")
        
        try:
            # Build search parameters
            params = {
                'q': query,
                'quickView': 'off'
            }
            
            # Add gender-specific search path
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
                print(f"[UniqloAgent] Search failed with status {response.status_code}")
                return []
            
            # Parse the response
            soup = BeautifulSoup(response.content, 'html.parser')
            products = self._parse_search_results(soup, max_results)
            
            print(f"[UniqloAgent] Found {len(products)} products")
            return products
            
        except Exception as e:
            print(f"[UniqloAgent] Search error: {str(e)}")
            return []
    
    def _get_gendered_search_url(self, gender: str) -> str:
        """Get gender-specific search URL"""
        if gender == "men":
            return f"{self.regional_url}/men/search"
        elif gender == "women":
            return f"{self.regional_url}/women/search"
        else:
            return self.search_url
    
    def _parse_search_results(self, soup: BeautifulSoup, max_results: int) -> List[UniqloProduct]:
        """Parse search results from Uniqlo HTML"""
        products = []
        
        # Uniqlo uses specific class names for product tiles
        product_selectors = [
            '.fr-ec-list-product-tile',
            '.product-tile',
            '.productTile',
            '[data-test="product-tile"]',
            '.product-item',
            '.tile'
        ]
        
        product_elements = []
        for selector in product_selectors:
            elements = soup.select(selector)
            if elements:
                product_elements = elements
                print(f"[UniqloAgent] Found products using selector: {selector}")
                break
        
        if not product_elements:
            # Fallback: look for any product-like containers
            product_elements = soup.find_all('div', class_=lambda x: x and 'product' in x.lower())
            if not product_elements:
                product_elements = soup.find_all('li', class_=lambda x: x and 'tile' in str(x).lower())
        
        print(f"[UniqloAgent] Found {len(product_elements)} product elements to parse")
        
        for element in product_elements[:max_results]:
            try:
                product = self._extract_product_data(element)
                if product and product.title:
                    products.append(product)
            except Exception as e:
                print(f"[UniqloAgent] Error parsing product: {str(e)}")
                continue
        
        return products
    
    def _extract_product_data(self, element) -> Optional[UniqloProduct]:
        """Extract product data from a single product element"""
        try:
            # Extract title
            title = self._extract_text(element, [
                '.fr-ec-list-product-tile-text',
                '.tile-text',
                '.product-title',
                'h3',
                'h4',
                '.name',
                'a[data-test="product-tile-link"]'
            ])
            
            # Extract price
            price = self._extract_text(element, [
                '.fr-ec-list-product-tile-price',
                '.tile-price',
                '.product-price',
                '.price',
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
            
            return UniqloProduct(
                title=title.strip(),
                brand="Uniqlo",
                price=price.strip() if price else "Price not available",
                image_url=image_url,
                product_url=product_url,
                colors=colors,
                description=""
            )
            
        except Exception as e:
            print(f"[UniqloAgent] Product extraction error: {str(e)}")
            return None
    
    def _extract_text(self, element, selectors: List[str]) -> str:
        """Extract text using multiple selector fallbacks"""
        for selector in selectors:
            found = element.select_one(selector)
            if found:
                text = found.get_text(strip=True)
                if text:
                    return text
                # Also check title/alt attributes
                for attr in ['title', 'alt']:
                    attr_text = found.get(attr)
                    if attr_text:
                        return attr_text
        
        return ""
    
    def _extract_image_url(self, element) -> str:
        """Extract product image URL"""
        img_selectors = [
            '.fr-ec-list-product-tile-image img',
            '.tile-image img',
            '.product-image img',
            'img[data-test="product-tile-image"]',
            'img'
        ]
        
        for selector in img_selectors:
            img = element.select_one(selector)
            if img:
                # Try different image attributes
                for attr in ['data-src', 'src', 'data-original', 'data-lazy']:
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
            'a[data-test="product-tile-link"]',
            '.fr-ec-list-product-tile-link',
            '.tile-link',
            '.product-link',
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
            '.fr-ec-list-product-tile-colors .color',
            '.tile-colors .color',
            '.product-colors .color',
            '[data-test="color-option"]',
            '.color-swatch'
        ]
        
        for selector in color_selectors:
            color_elements = element.select(selector)
            for color_el in color_elements:
                # Check various attributes for color information
                for attr in ['title', 'data-color', 'alt', 'aria-label']:
                    color_text = color_el.get(attr)
                    if color_text:
                        colors.append(color_text)
                
                # Also check for color names in text content
                color_text = color_el.get_text(strip=True)
                if color_text and len(color_text) < 30:
                    colors.append(color_text)
        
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
                'features': self._extract_features(soup),
                'materials': self._extract_materials(soup),
                'care_instructions': self._extract_care_instructions(soup),
                'sizes': self._extract_sizes(soup),
                'colors': self._extract_available_colors(soup),
                'styling_notes': self._extract_styling_notes(soup)
            }
            
            return details
            
        except Exception as e:
            print(f"[UniqloAgent] Product details error: {str(e)}")
            return {}
    
    def _extract_description(self, soup: BeautifulSoup) -> str:
        """Extract product description"""
        desc_selectors = [
            '.pdp-product-description',
            '.product-description',
            '[data-test="product-description"]',
            '.description',
            '.pdp-description'
        ]
        
        for selector in desc_selectors:
            desc = soup.select_one(selector)
            if desc:
                return desc.get_text(strip=True)
        
        return ""
    
    def _extract_features(self, soup: BeautifulSoup) -> List[str]:
        """Extract product features"""
        feature_selectors = [
            '.pdp-product-features li',
            '.product-features li',
            '[data-test="product-features"] li',
            '.features li'
        ]
        
        features = []
        for selector in feature_selectors:
            feature_items = soup.select(selector)
            for item in feature_items:
                feature_text = item.get_text(strip=True)
                if feature_text:
                    features.append(feature_text)
        
        return features
    
    def _extract_materials(self, soup: BeautifulSoup) -> List[str]:
        """Extract material information"""
        material_selectors = [
            '.pdp-product-materials',
            '.product-materials',
            '[data-test="product-materials"]',
            '.materials'
        ]
        
        for selector in material_selectors:
            material_section = soup.select_one(selector)
            if material_section:
                material_text = material_section.get_text(strip=True)
                # Split and clean material list
                return [m.strip() for m in material_text.split(',') if m.strip()]
        
        return []
    
    def _extract_care_instructions(self, soup: BeautifulSoup) -> List[str]:
        """Extract care instructions"""
        care_selectors = [
            '.pdp-product-care li',
            '.product-care li',
            '[data-test="care-instructions"] li',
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
            '.pdp-size-selector .size',
            '.size-selector .size',
            '[data-test="size-option"]',
            '.sizes .size'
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
            '.pdp-color-selector .color',
            '.color-selector .color',
            '[data-test="color-option"]',
            '.colors .color'
        ]
        
        colors = []
        for selector in color_selectors:
            color_elements = soup.select(selector)
            for color_el in color_elements:
                color_text = color_el.get('title') or color_el.get('alt') or color_el.get_text(strip=True)
                if color_text:
                    colors.append(color_text)
        
        return colors
    
    def _extract_styling_notes(self, soup: BeautifulSoup) -> str:
        """Extract styling notes or recommendations"""
        styling_selectors = [
            '.pdp-styling-notes',
            '.styling-notes',
            '[data-test="styling-notes"]',
            '.how-to-style'
        ]
        
        for selector in styling_selectors:
            styling = soup.select_one(selector)
            if styling:
                return styling.get_text(strip=True)
        
        return ""

# Example usage and testing
if __name__ == "__main__":
    agent = UniqloAgent()
    
    # Test search functionality
    test_queries = [
        ("heattech t-shirt", "men"),
        ("cashmere sweater", "women"),
        ("jeans", "unisex")
    ]
    
    for query, gender in test_queries:
        print(f"\n=== Testing: {query} ({gender}) ===")
        products = agent.search_products(query, gender, max_results=3)
        
        for i, product in enumerate(products, 1):
            print(f"{i}. {product.brand} - {product.title}")
            print(f"   Price: {product.price}")
            print(f"   URL: {product.product_url}")
            print(f"   Colors: {product.colors}")