"""
Query Builder Agent - Converts GPT style summaries into search queries for fashion retailers
"""
import re
from typing import List, Dict, Any
from dataclasses import dataclass

@dataclass
class StyleQuery:
    """Represents a search query for a specific fashion item"""
    item_type: str
    keywords: List[str]
    colors: List[str]
    styles: List[str]
    gender: str = "unisex"
    
    def to_search_string(self) -> str:
        """Convert to a search string for retailer websites"""
        all_terms = [self.item_type] + self.keywords + self.colors + self.styles
        return " ".join(all_terms).strip()

class QueryBuilderAgent:
    """Builds targeted search queries from GPT-generated style summaries"""
    
    def __init__(self):
        # Item type mappings
        self.item_patterns = {
            r'(hoodie|sweatshirt|pullover)': 'hoodie',
            r'(sweatpants|joggers|track pants|lounge pants)': 'sweatpants',
            r'(sneakers|trainers|athletic shoes|running shoes)': 'sneakers',
            r'(jeans|denim)': 'jeans',
            r'(t-shirt|tee|basic tee)': 't-shirt',
            r'(jacket|coat|outerwear)': 'jacket',
            r'(dress|midi dress|maxi dress|mini dress)': 'dress',
            r'(pants|trousers|chinos)': 'pants',
            r'(shirt|blouse|button-down)': 'shirt',
            r'(skirt|mini skirt|midi skirt)': 'skirt',
            r'(boots|ankle boots|combat boots)': 'boots',
            r'(sandals|slides|flip flops)': 'sandals'
        }
        
        # Style descriptors
        self.style_patterns = {
            r'(oversized|baggy|loose|relaxed)': 'oversized',
            r'(fitted|slim|tight|tailored)': 'fitted',
            r'(casual|everyday|relaxed)': 'casual',
            r'(formal|dressy|elegant)': 'formal',
            r'(minimal|minimalist|clean|simple)': 'minimalist',
            r'(vintage|retro|classic)': 'vintage',
            r'(sporty|athletic|active)': 'sporty',
            r'(bohemian|boho|free-spirited)': 'bohemian',
            r'(edgy|punk|alternative|grunge)': 'edgy',
            r'(preppy|collegiate|traditional)': 'preppy'
        }
        
        # Color extraction
        self.color_patterns = {
            r'(black|dark)': 'black',
            r'(white|ivory|cream)': 'white',
            r'(gray|grey|charcoal)': 'grey',
            r'(beige|tan|nude|neutral)': 'beige',
            r'(navy|dark blue)': 'navy',
            r'(blue|denim blue)': 'blue',
            r'(red|burgundy|crimson)': 'red',
            r'(green|olive|forest)': 'green',
            r'(brown|camel|cognac)': 'brown',
            r'(pink|rose|blush)': 'pink',
            r'(yellow|mustard|gold)': 'yellow',
            r'(purple|violet|lavender)': 'purple'
        }
    
    def extract_items_from_style(self, style_summary: str) -> List[str]:
        """Extract clothing items from style summary"""
        items = []
        summary_lower = style_summary.lower()
        
        for pattern, item_type in self.item_patterns.items():
            if re.search(pattern, summary_lower):
                items.append(item_type)
        
        # Remove duplicates while preserving order
        return list(dict.fromkeys(items))
    
    def extract_styles_from_summary(self, style_summary: str) -> List[str]:
        """Extract style descriptors from summary"""
        styles = []
        summary_lower = style_summary.lower()
        
        for pattern, style_type in self.style_patterns.items():
            if re.search(pattern, summary_lower):
                styles.append(style_type)
        
        return list(dict.fromkeys(styles))
    
    def extract_colors_from_summary(self, style_summary: str) -> List[str]:
        """Extract colors from summary"""
        colors = []
        summary_lower = style_summary.lower()
        
        for pattern, color in self.color_patterns.items():
            if re.search(pattern, summary_lower):
                colors.append(color)
        
        return list(dict.fromkeys(colors))
    
    def detect_gender_preference(self, style_summary: str) -> str:
        """Detect gender preference from style summary"""
        summary_lower = style_summary.lower()
        
        # Explicit gender mentions
        if re.search(r'\b(men\'s|male|masculine|guy|man)\b', summary_lower):
            return "men"
        elif re.search(r'\b(women\'s|female|feminine|girl|woman|lady)\b', summary_lower):
            return "women"
        
        # Style-based gender inference (more nuanced)
        masculine_indicators = ['rugged', 'workwear', 'utilitarian', 'cargo', 'heavyweight']
        feminine_indicators = ['flowy', 'delicate', 'floral', 'wrap', 'bodycon', 'midi dress']
        
        masculine_score = sum(1 for indicator in masculine_indicators if indicator in summary_lower)
        feminine_score = sum(1 for indicator in feminine_indicators if indicator in summary_lower)
        
        if masculine_score > feminine_score:
            return "men"
        elif feminine_score > masculine_score:
            return "women"
        
        return "unisex"
    
    def build_queries_from_style(self, style_summary: str, max_queries: int = 5) -> List[StyleQuery]:
        """
        Build targeted search queries from GPT style summary
        
        Args:
            style_summary: The GPT-generated style analysis
            max_queries: Maximum number of queries to generate
        
        Returns:
            List of StyleQuery objects for different fashion items
        """
        items = self.extract_items_from_style(style_summary)
        styles = self.extract_styles_from_summary(style_summary)
        colors = self.extract_colors_from_summary(style_summary)
        gender = self.detect_gender_preference(style_summary)
        
        queries = []
        
        # Generate queries for each identified item
        for item in items[:max_queries]:
            # Select most relevant styles and colors for this item
            relevant_styles = self._get_relevant_styles_for_item(item, styles)
            relevant_colors = self._get_relevant_colors_for_item(item, colors)
            
            query = StyleQuery(
                item_type=item,
                keywords=relevant_styles,
                colors=relevant_colors[:2],  # Limit to 2 colors max
                styles=relevant_styles[:2],  # Limit to 2 styles max
                gender=gender
            )
            queries.append(query)
        
        return queries
    
    def _get_relevant_styles_for_item(self, item: str, all_styles: List[str]) -> List[str]:
        """Get styles most relevant to a specific item type"""
        # Item-specific style relevance mapping
        item_style_relevance = {
            'hoodie': ['oversized', 'casual', 'sporty', 'minimalist'],
            'sweatpants': ['fitted', 'oversized', 'casual', 'sporty'],
            'sneakers': ['minimalist', 'sporty', 'casual'],
            'jeans': ['fitted', 'casual', 'vintage'],
            'dress': ['fitted', 'formal', 'bohemian', 'minimalist'],
            'jacket': ['formal', 'edgy', 'vintage', 'preppy']
        }
        
        relevant = item_style_relevance.get(item, all_styles)
        return [style for style in all_styles if style in relevant]
    
    def _get_relevant_colors_for_item(self, item: str, all_colors: List[str]) -> List[str]:
        """Get colors most relevant to a specific item type"""
        # Some items work better with certain colors
        neutral_colors = ['black', 'white', 'grey', 'beige', 'navy']
        
        if item in ['sneakers', 't-shirt', 'hoodie']:
            # These items often look good in neutrals
            return [color for color in all_colors if color in neutral_colors] + \
                   [color for color in all_colors if color not in neutral_colors]
        
        return all_colors

# Example usage and testing
if __name__ == "__main__":
    agent = QueryBuilderAgent()
    
    # Test with sample style summaries
    test_summaries = [
        "This person has a casual, minimalist style featuring oversized black hoodies, fitted grey sweatpants, and white sneakers. The aesthetic is comfortable yet put-together.",
        "The style is feminine and elegant with midi dresses in navy and beige, paired with brown ankle boots. A sophisticated, professional look.",
        "Edgy masculine style with black jeans, vintage band t-shirts, and combat boots. Grunge-inspired aesthetic with dark colors."
    ]
    
    for i, summary in enumerate(test_summaries, 1):
        print(f"\n=== Test Case {i} ===")
        print(f"Input: {summary}")
        
        queries = agent.build_queries_from_style(summary)
        
        print(f"Generated {len(queries)} queries:")
        for j, query in enumerate(queries, 1):
            print(f"  {j}. {query.to_search_string()} (gender: {query.gender})")

# Standalone function matching your requested pattern
def build_queries_from_style(style_summary: str) -> List[str]:
    """
    Build search queries from style summary - simplified version
    
    Args:
        style_summary: GPT-generated style analysis
    
    Returns:
        List of search query strings
    """
    agent = QueryBuilderAgent()
    style_queries = agent.build_queries_from_style(style_summary)
    return [q.to_search_string() for q in style_queries]