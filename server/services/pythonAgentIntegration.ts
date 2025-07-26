/**
 * Python Agent Integration Service
 * Interfaces with the TrendLens Python scraping agents
 */
import { spawn } from 'child_process';
import path from 'path';

interface PythonAgentProduct {
  title: string;
  brand: string;
  price: string;
  image_url: string;
  product_url: string;
  source: string;
  colors: string[];
  description: string;
  availability: string;
  relevance_score: number;
  query_info?: {
    item_type: string;
    keywords: string[];
    colors: string[];
    styles: string[];
  };
}

interface PythonAgentResponse {
  success: boolean;
  products: PythonAgentProduct[];
  metadata: {
    total_found: number;
    queries_used?: string[];
    sources_searched: string[];
    gender_filter: string;
    style_summary_excerpt?: string;
  };
  error?: string;
}

export class PythonAgentService {
  private agentPath: string;

  constructor() {
    this.agentPath = path.join(process.cwd(), 'trendlens_agents', 'main_agent_runner.py');
  }

  /**
   * Search products using style analysis from GPT
   */
  async searchByStyleAnalysis(
    styleAnalysis: string,
    gender: string = 'unisex',
    maxResults: number = 20
  ): Promise<PythonAgentResponse> {
    console.log('[PythonAgentService] Starting style-based search');
    
    return new Promise((resolve, reject) => {
      const pythonProcess = spawn('python', [
        'api_runner.py',
        'search_by_style',
        styleAnalysis,
        gender,
        maxResults.toString()
      ], {
        cwd: path.join(process.cwd(), 'trendlens_agents'),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('[PythonAgentService] Python process failed:', stderr);
          resolve({
            success: false,
            products: [],
            metadata: {
              total_found: 0,
              sources_searched: [],
              gender_filter: gender
            },
            error: `Python agent failed with code ${code}: ${stderr}`
          });
          return;
        }

        try {
          const result = JSON.parse(stdout);
          console.log(`[PythonAgentService] Found ${result.products?.length || 0} products`);
          resolve(result);
        } catch (parseError) {
          console.error('[PythonAgentService] Failed to parse Python output:', parseError);
          resolve({
            success: false,
            products: [],
            metadata: {
              total_found: 0,
              sources_searched: [],
              gender_filter: gender
            },
            error: 'Failed to parse Python agent response'
          });
        }
      });

      // Timeout after 60 seconds
      setTimeout(() => {
        pythonProcess.kill();
        resolve({
          success: false,
          products: [],
          metadata: {
            total_found: 0,
            sources_searched: [],
            gender_filter: gender
          },
          error: 'Python agent timed out'
        });
      }, 60000);
    });
  }

  /**
   * Search products using direct query
   */
  async searchByQuery(
    query: string,
    gender: string = 'unisex',
    maxResults: number = 20
  ): Promise<PythonAgentResponse> {
    console.log(`[PythonAgentService] Direct search for: ${query}`);
    
    return new Promise((resolve, reject) => {
      const pythonProcess = spawn('python', [
        'api_runner.py',
        'search_by_query',
        query,
        gender,
        maxResults.toString()
      ], {
        cwd: path.join(process.cwd(), 'trendlens_agents'),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          console.error('[PythonAgentService] Python process failed:', stderr);
          resolve({
            success: false,
            products: [],
            metadata: {
              total_found: 0,
              sources_searched: [],
              gender_filter: gender
            },
            error: `Python agent failed with code ${code}: ${stderr}`
          });
          return;
        }

        try {
          const result = JSON.parse(stdout);
          console.log(`[PythonAgentService] Found ${result.products?.length || 0} products`);
          resolve(result);
        } catch (parseError) {
          console.error('[PythonAgentService] Failed to parse Python output:', parseError);
          resolve({
            success: false,
            products: [],
            metadata: {
              total_found: 0,
              sources_searched: [],
              gender_filter: gender
            },
            error: 'Failed to parse Python agent response'
          });
        }
      });

      // Timeout after 60 seconds
      setTimeout(() => {
        pythonProcess.kill();
        resolve({
          success: false,
          products: [],
          metadata: {
            total_found: 0,
            sources_searched: [],
            gender_filter: gender
          },
          error: 'Python agent timed out'
        });
      }, 60000);
    });
  }

  /**
   * Test a single source for debugging
   */
  async testSource(
    sourceName: string,
    query: string = 'black hoodie'
  ): Promise<any> {
    console.log(`[PythonAgentService] Testing source: ${sourceName}`);
    
    return new Promise((resolve, reject) => {
      const pythonProcess = spawn('python', [
        this.agentPath,
        'test',
        sourceName,
        query
      ], {
        cwd: path.join(process.cwd(), 'trendlens_agents'),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code) => {
        try {
          const result = JSON.parse(stdout);
          resolve(result);
        } catch (parseError) {
          resolve({
            success: false,
            error: 'Failed to parse test response',
            raw_output: stdout,
            raw_error: stderr
          });
        }
      });

      // Timeout after 30 seconds for tests
      setTimeout(() => {
        pythonProcess.kill();
        resolve({
          success: false,
          error: 'Test timed out'
        });
      }, 30000);
    });
  }

  /**
   * Get system status
   */
  async getSystemStatus(): Promise<any> {
    return new Promise((resolve, reject) => {
      const pythonProcess = spawn('python', [
        this.agentPath,
        'status'
      ], {
        cwd: path.join(process.cwd(), 'trendlens_agents'),
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let stdout = '';
      let stderr = '';

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      pythonProcess.on('close', (code) => {
        try {
          const result = JSON.parse(stdout);
          resolve(result);
        } catch (parseError) {
          resolve({
            status: 'error',
            error: 'Failed to get system status',
            raw_output: stdout,
            raw_error: stderr
          });
        }
      });

      // Timeout after 15 seconds for status
      setTimeout(() => {
        pythonProcess.kill();
        resolve({
          status: 'timeout',
          error: 'Status check timed out'
        });
      }, 15000);
    });
  }

  /**
   * Convert Python agent products to TrendLens format
   */
  convertToTrendLensFormat(pythonProducts: PythonAgentProduct[]): any[] {
    return pythonProducts.map(product => ({
      id: `python_${product.source}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: product.title,
      brand: product.brand,
      price: this.parsePrice(product.price),
      imageUrl: product.image_url,
      productUrl: product.product_url,
      backupImageUrls: [],
      tags: this.generateTagsFromProduct(product),
      source: `python_${product.source}`,
      gender: 'unisex', // Will be determined by filtering logic
      relevanceScore: product.relevance_score || 0,
      colors: product.colors,
      description: product.description,
      availability: product.availability
    }));
  }

  private parsePrice(priceString: string): number {
    // Extract numeric price from string like "$29.99" or "£45.00"
    const match = priceString.match(/[\d,]+\.?\d*/);
    if (match) {
      return parseFloat(match[0].replace(',', ''));
    }
    return 0;
  }

  private generateTagsFromProduct(product: PythonAgentProduct): string[] {
    const tags = new Set<string>();
    
    // Add source as tag
    tags.add(product.source);
    
    // Add brand as tag
    if (product.brand && product.brand !== product.source) {
      tags.add(product.brand.toLowerCase());
    }
    
    // Add colors as tags
    product.colors.forEach(color => {
      if (color) {
        tags.add(color.toLowerCase());
      }
    });
    
    // Extract tags from title
    const title = product.title.toLowerCase();
    const commonFashionTerms = [
      'hoodie', 'sweater', 'jeans', 'dress', 'shirt', 'pants', 'shoes',
      'sneakers', 'boots', 't-shirt', 'jacket', 'coat', 'skirt', 'shorts',
      'casual', 'formal', 'sporty', 'vintage', 'modern', 'oversized', 'fitted'
    ];
    
    commonFashionTerms.forEach(term => {
      if (title.includes(term)) {
        tags.add(term);
      }
    });
    
    // Add query info tags if available
    if (product.query_info) {
      tags.add(product.query_info.item_type);
      product.query_info.keywords.forEach(keyword => tags.add(keyword));
      product.query_info.styles.forEach(style => tags.add(style));
    }
    
    return Array.from(tags).slice(0, 10); // Limit to 10 tags
  }
}

// Export singleton instance
export const pythonAgentService = new PythonAgentService();
export default pythonAgentService;