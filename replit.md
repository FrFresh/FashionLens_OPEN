# TrendLens - AI Fashion Recommendation Platform

## Project Overview
TrendLens is an advanced AI-powered fashion platform that transforms personal style discovery through intelligent recommendation technologies and multi-source product aggregation. The application provides data-driven, personalized fashion guidance by leveraging cutting-edge machine learning and comprehensive e-commerce integrations.

## Key Technologies
- React.js with TypeScript frontend
- Node.js Express backend  
- Python web scraping system for multi-source product collection
- Advanced AI integration (OpenAI GPT-4o, xAI)
- Computer vision-enabled image processing
- PostgreSQL for user data management
- Machine learning recommendation engine
- Multi-source product integrations (SSENSE, Zara, ASOS, Uniqlo, Shopify)
- Intelligent gender and style-based product filtering

## Recent Changes (January 26, 2025)

### ✅ Python Web Scraping System - COMPLETED
- Built complete modular Python web scraping system with 4 fashion retailers
- Created individual agents for SSENSE, Zara, ASOS, and Uniqlo with specific selectors
- Implemented simplified agent pattern following user's requested structure
- Added query builder that converts GPT style analysis into targeted search queries
- Created aggregator that combines and ranks results from multiple sources
- Integrated Python agents with TrendLens API through new endpoints:
  - `POST /api/python-agents/search-by-style` - Style-based product search
  - `POST /api/python-agents/search-by-query` - Direct query search
  - `GET /api/python-agents/status` - System health check
  - `POST /api/python-agents/test-source` - Individual source testing

### ✅ SSENSE Integration Enhancement
- Updated SSENSE agent with user-provided specific selectors:
  - `div.ProductItem` for product containers
  - `p.ProductItem__brandName` for brand names
  - `p.ProductItem__name` for product names
  - `p.ProductItem__price` for pricing
  - Gender-specific URL routing for men/women/unisex searches

### ✅ Architecture Improvements
- Implemented concurrent scraping with rate limiting and error handling
- Added User-Agent rotation and request delays for ethical scraping
- Created comprehensive error handling and fallback mechanisms
- Built relevance scoring and product ranking algorithms
- Added gender filtering across all sources
- Implemented data structure standardization across all agents

## System Architecture

### Frontend (React + TypeScript)
- Style analysis page with image upload
- Product recommendation display
- AI chat interface for style guidance
- Price tracking and notifications

### Backend (Node.js + Express)
- RESTful API endpoints
- Image processing and analysis
- AI integration for style analysis
- Database operations and user management
- Python agent integration layer

### Python Web Scraping System
```
trendlens_agents/
├── query_builder_agent.py     # Converts style analysis to search queries
├── aggregator_agent.py        # Combines and ranks results
├── main_agent_runner.py       # Main orchestration
└── web_agents/
    ├── ssense_agent.py        # SSENSE scraper
    ├── zara_agent.py          # Zara scraper  
    ├── asos_agent.py          # ASOS scraper
    ├── uniqlo_agent.py        # Uniqlo scraper
    └── simplified_agents.py   # Streamlined implementations
```

### Database (PostgreSQL)
- User profiles and preferences
- Style analysis history
- Product tracking and alerts
- Outfit recommendations

## User Preferences
- Prefers simplified, streamlined code structure
- Values modular agent architecture for web scraping
- Focuses on specific CSS selectors for reliable data extraction
- Emphasizes ethical scraping practices with rate limiting
- Wants comprehensive error handling and fallback mechanisms

## Technical Implementation Notes

### Web Scraping Best Practices
- Rate limiting: 1-5 second delays between requests
- User-Agent rotation using fake-useragent library
- Timeout handling: 15-20 second request timeouts
- Graceful error handling with detailed logging
- Respect for robots.txt and site terms of service

### AI Integration
- Using OpenAI GPT-4o (latest model) for style analysis
- xAI Grok models available as alternative
- Computer vision for uploaded image analysis
- Natural language processing for style recommendations

### API Integration Status
- **Shopify Storefront API**: Configured (requires store-specific tokens)
- **Python Web Scraping**: Active and integrated
- **OpenAI/xAI**: Configured with API keys
- **Fashion APIs**: Reserved for future integration

## Current Capabilities
- Upload photo for AI style analysis
- Generate targeted search queries from style descriptions
- Scrape products from 4 major fashion retailers concurrently
- Rank and filter products by relevance and gender
- Provide clickable links to original retailer products
- System health monitoring and individual source testing

## Development Status
The Python web scraping system is fully integrated and operational. The architecture supports easy addition of new retailers and maintains high reliability through comprehensive error handling. API endpoints are tested and functional within the TrendLens application.

## Future Enhancements
- Additional retailer integrations (H&M, Forever 21, etc.)
- Machine learning-based product categorization
- Advanced image analysis for style matching
- Price tracking and alert notifications
- Social features and style sharing