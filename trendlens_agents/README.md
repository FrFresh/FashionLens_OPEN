# TrendLens Fashion Scraping Agents

A modular Python-based web scraping system for fashion retailers, designed to work with the TrendLens AI fashion recommendation platform.

## Architecture

The system consists of several modular components:

- **Query Builder Agent** - Converts GPT style summaries into targeted search queries
- **Web Agents** - Individual scrapers for different fashion retailers
- **Aggregator Agent** - Combines and ranks results from multiple sources
- **Main Agent Runner** - Central orchestration and API interface

## Supported Retailers

- **SSENSE** - High-end designer fashion
- **Zara** - Fast fashion and contemporary styles
- **ASOS** - Wide range of brands and styles
- **Uniqlo** - Basic and functional fashion

## Features

### Style-Based Search
Convert GPT-generated style analysis into product recommendations:
```python
python main_agent_runner.py style "This person has a casual, minimalist style featuring oversized black hoodies, fitted grey sweatpants, and white sneakers." unisex 10
```

### Direct Query Search
Search using specific product queries:
```python
python main_agent_runner.py query "black hoodie" men 5
```

### Individual Source Testing
Test specific retailers for debugging:
```python
python main_agent_runner.py test zara "midi dress"
```

### System Status
Check availability of all scraping agents:
```python
python main_agent_runner.py status
```

## Integration with TrendLens

The Python agents are integrated with the main TrendLens application through the following API endpoints:

- `POST /api/python-agents/search-by-style` - Style-based product search
- `POST /api/python-agents/search-by-query` - Direct query search
- `GET /api/python-agents/status` - System status
- `POST /api/python-agents/test-source` - Test individual sources

## Technical Implementation

### Web Scraping Best Practices
- Rate limiting with random delays (1-5 seconds between requests)
- Rotating User-Agent headers using `fake-useragent`
- Graceful error handling and fallback selectors
- Respect for robots.txt and site terms of service

### Data Structure
Each scraped product includes:
- Title and brand information
- Price and availability
- Product images and URLs
- Available colors and sizes
- Source retailer identification
- Relevance scoring

### Replit Environment Compatibility
- Uses standard Python packages (requests, beautifulsoup4, lxml)
- Designed for outbound HTTPS requests
- Includes proper error handling for network timeouts
- Supports concurrent execution for multiple sources

## Rate Limiting & Ethical Scraping

The system implements responsible scraping practices:
- Configurable delays between requests
- User-Agent rotation
- Timeout handling
- Graceful degradation when sites are unavailable
- No aggressive crawling or site disruption

## Error Handling

The system provides comprehensive error handling:
- Network timeout protection
- Invalid HTML parsing recovery
- Missing data field fallbacks
- Source availability checking
- Detailed logging for debugging

## Performance Considerations

- Concurrent execution across multiple sources
- Efficient product deduplication
- Relevance-based ranking algorithms
- Configurable result limits
- Memory-efficient data structures

## Development & Testing

### Running Tests
```bash
cd trendlens_agents
python main_agent_runner.py test ssense "black hoodie"
```

### Adding New Retailers
1. Create new agent in `web_agents/` following the existing pattern
2. Implement the standard interface methods
3. Add to the aggregator agent
4. Test thoroughly with various queries

### Debugging
The system includes extensive logging for troubleshooting:
- Request/response logging
- Product parsing details
- Error tracking and reporting
- Performance metrics

## Limitations

- Some sites may have anti-bot protection
- Product availability changes frequently
- Pricing information may become outdated
- Site structure changes can break selectors

## Future Enhancements

- Machine learning-based relevance scoring
- Advanced product categorization
- Price tracking and alerts
- Image analysis for style matching
- Additional retailer integrations