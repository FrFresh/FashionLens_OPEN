import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { products, outfits } from "@db/schema";
import { like, or, eq, and } from "drizzle-orm";
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { 
  analyzeStyle, 
  analyzeStyleFormatted, 
  setLastUploadedImage, 
  analyzeLastUploadedImage,
  initializeAIClient
} from "./services/styleAnalysis";
import { fetchProducts } from "./services/fetchProducts";
import { enrichProductWithTags } from "./services/productTagEnrichment";
import { pythonAgentService } from "./services/pythonAgentIntegration";

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }
    cb(null, true);
  }
});

export function registerRoutes(app: Express): Server {
  // Style Analysis endpoint
  app.post("/api/style-analysis", upload.single('image'), async (req, res) => {
    let uploadedFilePath: string | undefined;

    try {
      if (!req.file) {
        throw new Error("No image file uploaded");
      }

      uploadedFilePath = req.file.path;
      console.log("Processing image:", uploadedFilePath);
      
      // Track the last uploaded image path for later use
      setLastUploadedImage(uploadedFilePath);

      // Reinitialize the AI client at runtime - helps with lazy-loaded environment variables
      console.log("Reinitializing AI client before style analysis...");
      const aiInitialized = initializeAIClient();
      
      // Check if API initialization was successful
      if (!aiInitialized) {
        console.error("API KEY ERROR: Failed to initialize AI client - API keys may be missing or invalid");
        throw new Error("Neither XAI nor OpenAI API key is configured");
      }

      // Analyze the style
      const analysis = await analyzeStyle(uploadedFilePath);

      // Send response
      res.json({
        success: true,
        message: "Style analysis completed successfully",
        analysis,
        detailedAnalysis: analysis.detailedAnalysis || null
      });

    } catch (error: any) {
      console.error("Style analysis error:", error);
      const statusCode = error.status || 500;
      const errorMessage = error.message || "An error occurred during style analysis";

      res.status(statusCode).json({
        success: false,
        message: errorMessage,
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });

    } finally {
      // We're keeping the last uploaded file for later analysis
      // No cleanup needed as we want to keep the file for the last-image endpoint
      console.log("Keeping uploaded file for later analysis:", uploadedFilePath);
    }
  });

  // Get available products
  app.get("/api/products", async (_req, res) => {
    try {
      const products = await db.query.products.findMany();
      res.json({ success: true, products: products || [] });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.json({ success: false, products: [] });
    }
  });

  // Formatted Style Analysis endpoint - returns JSON in specific format
  app.post("/api/style-analysis/formatted", upload.single('image'), async (req, res) => {
    let uploadedFilePath: string | undefined;

    try {
      if (!req.file) {
        throw new Error("No image file uploaded");
      }

      uploadedFilePath = req.file.path;
      console.log("Processing image for formatted style analysis:", uploadedFilePath);
      
      // Track the last uploaded image path for later use
      setLastUploadedImage(uploadedFilePath);

      // Reinitialize the AI client at runtime - helps with lazy-loaded environment variables
      console.log("Reinitializing AI client before formatted style analysis...");
      const aiInitialized = initializeAIClient();
      
      // Check if API initialization was successful
      if (!aiInitialized) {
        console.error("API KEY ERROR: Failed to initialize AI client - API keys may be missing or invalid");
        throw new Error("Neither XAI nor OpenAI API key is configured");
      }

      // Analyze the style in the requested format
      const formattedAnalysis = await analyzeStyleFormatted(uploadedFilePath);

      // Send response directly in the requested format
      res.json(formattedAnalysis);

    } catch (error: any) {
      console.error("Formatted style analysis error:", error);
      res.status(500).json({
        colorPalette: [],
        fit: "Error: " + (error.message || "Analysis failed"),
        aesthetic: "Error: Could not determine aesthetic"
      });

    } finally {
      // We're keeping the last uploaded file for later analysis
      // No cleanup needed as we want to keep the file for the last-image endpoint
      console.log("Keeping uploaded file for later analysis:", uploadedFilePath);
    }
  });

  // Analyze last uploaded image without new upload
  app.get("/api/style-analysis/last-image", async (_req, res) => {
    try {
      const analysis = await analyzeLastUploadedImage();
      
      if (!analysis) {
        return res.status(404).json({
          success: false,
          message: "No image has been uploaded yet",
          colorPalette: [],
          fit: "No image available",
          aesthetic: "No image available"
        });
      }
      
      res.json({
        success: true,
        ...analysis
      });
    } catch (error: any) {
      console.error("Error analyzing last uploaded image:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Failed to analyze last uploaded image",
        colorPalette: [],
        fit: "Error during analysis",
        aesthetic: "Error during analysis"
      });
    }
  });

  // Get outfit recommendations
  app.get("/api/outfits", async (req, res) => {
    try {
      const { gender, style, occasion, season } = req.query;
      
      // Build a conditions array for filtering
      const conditions = [];
      
      if (gender && gender !== 'all') {
        conditions.push(eq(outfits.gender, gender as string));
      }
      
      if (style) {
        conditions.push(eq(outfits.style, style as string));
      }
      
      if (occasion) {
        conditions.push(eq(outfits.occasion, occasion as string));
      }
      
      if (season) {
        conditions.push(eq(outfits.season, season as string));
      }
      
      // Execute query with conditions if any
      let outfitResults;
      if (conditions.length > 0) {
        outfitResults = await db
          .select()
          .from(outfits)
          .where(conditions.length === 1 ? conditions[0] : and(...conditions));
      } else {
        outfitResults = await db.select().from(outfits);
      }
      
      // Parse the JSON strings in the items field
      const parsedOutfits = outfitResults.map(outfit => {
        try {
          // Handle different formats of items data
          let parsedItems: any[] = [];
          
          // If it's already an array
          if (Array.isArray(outfit.items)) {
            parsedItems = [...outfit.items];
          } else if (outfit.items === null) {
            // Handle null case
            parsedItems = [];
          } else if (typeof outfit.items === 'object') {
            // Handle object case (could be a JsonValue from database)
            // This converts the object to an array if possible
            const objWithLength = outfit.items as any;
            if (objWithLength.length !== undefined) {
              for (let i = 0; i < objWithLength.length; i++) {
                if (objWithLength[i] !== undefined) {
                  parsedItems.push(objWithLength[i]);
                }
              }
            }
          } else {
            // Otherwise try to parse the string
            const itemsStr = outfit.items as string;
            if (typeof itemsStr === 'string') {
              // Try to parse it as JSON
              const parsed = JSON.parse(itemsStr);
              
              // Convert to array if needed
              parsedItems = Array.isArray(parsed) ? parsed : [parsed];
            }
          }
          
          return {
            ...outfit,
            items: parsedItems
          };
        } catch (error) {
          console.error(`Error parsing items for outfit ${outfit.id}:`, error, outfit.items);
          // Return the outfit with empty items array rather than failing completely
          return {
            ...outfit,
            items: []
          };
        }
      });
      
      res.json(parsedOutfits);
    } catch (error) {
      console.error("Error fetching outfit recommendations:", error);
      res.status(500).json({ 
        error: "Failed to fetch outfit recommendations",
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  });

  // Product recommendations API with advanced filtering
  app.get("/api/product-recommendations", async (req, res) => {
    try {
      const { 
        keywords, 
        categories, 
        colors, 
        gender,
        styleKeywords,
        minPrice,
        maxPrice,
        brands,
        sources
      } = req.query;
      
      console.log(`Product recommendations request:`, { 
        keywords, categories, colors, gender, 
        styleKeywords, minPrice, maxPrice, brands, sources 
      });
      
      // Parse the query parameters
      const keywordsArray = keywords ? (keywords as string).split(',') : [];
      const categoriesArray = categories ? (categories as string).split(',') : [];
      const colorsArray = colors ? (colors as string).split(',') : [];
      const genderValue = gender as string || 'auto';
      
      // Parse additional filter parameters
      const styleKeywordsArray = styleKeywords ? (styleKeywords as string).split(',') : [];
      const parsedMinPrice = minPrice ? parseFloat(minPrice as string) : undefined;
      const parsedMaxPrice = maxPrice ? parseFloat(maxPrice as string) : undefined;
      const brandsArray = brands ? (brands as string).split(',') : [];
      const sourcesArray = sources ? (sources as string).split(',') : [];
      
      // Fetch products from all sources with gender filtering
      let recommendations = await fetchProducts(
        keywordsArray,
        categoriesArray,
        colorsArray,
        genderValue,
        24 // Increased max results to allow for filtering
      );
      
      // Apply additional filters (if any)
      const hasAdditionalFilters = styleKeywordsArray.length > 0 || 
                                  brandsArray.length > 0 || 
                                  sourcesArray.length > 0 || 
                                  parsedMinPrice !== undefined || 
                                  parsedMaxPrice !== undefined;
      
      if (hasAdditionalFilters) {
        // Import the combined filtering function directly within this function scope
        const { filterProductsExtended } = await import('../client/src/utils/combinedFilters');
        
        // Use our combined filtering approach to apply all filters at once
        // This is more efficient than applying filters sequentially
        recommendations = filterProductsExtended(recommendations, {
          gender: genderValue,
          styleKeywords: styleKeywordsArray.length > 0 ? styleKeywordsArray : undefined,
          minPrice: parsedMinPrice,
          maxPrice: parsedMaxPrice,
          brands: brandsArray.length > 0 ? brandsArray : undefined,
          sources: sourcesArray.length > 0 ? sourcesArray : undefined
        });
        
        console.log(`Applied combined filtering: ${recommendations.length} products remain`);
      }
      
      // Limit to top 12 recommendations after filtering
      recommendations = recommendations.slice(0, 12);
      
      // Log results for troubleshooting
      console.log(`Found ${recommendations.length} recommendations for gender=${genderValue}`);
      if (recommendations.length > 0) {
        console.log(`Top ranked products from external sources:`);
        recommendations.slice(0, 3).forEach((product, index) => {
          console.log(`#${index+1}: "${product.name}" from ${product.source} (score: ${product.relevanceScore})`);
        });
      }
      
      res.json({
        success: true,
        gender: genderValue,
        count: recommendations.length,
        filters: {
          keywords: keywordsArray,
          categories: categoriesArray,
          colors: colorsArray,
          gender: genderValue,
          styleKeywords: styleKeywordsArray,
          minPrice: parsedMinPrice,
          maxPrice: parsedMaxPrice,
          brands: brandsArray,
          sources: sourcesArray
        },
        recommendations: recommendations
      });
    } catch (error) {
      console.error("Error fetching product recommendations:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to fetch product recommendations",
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  });

  // Generate AI style tags for a product
  app.post("/api/products/generate-tags", async (req, res) => {
    try {
      const { product } = req.body;
      
      if (!product || !product.name) {
        return res.status(400).json({ 
          success: false, 
          message: "Missing required product information" 
        });
      }
      
      console.log(`Generating AI style tags for product: ${product.name}`);
      
      // Reinitialize the AI client to ensure it's available
      initializeAIClient();
      
      // Enrich the product with AI-generated style tags
      const enrichedProduct = await enrichProductWithTags(product);
      
      // Return the enriched product
      res.json({
        success: true,
        message: "Successfully generated style tags",
        product: enrichedProduct,
        generatedTags: enrichedProduct.tags || []
      });
    } catch (error) {
      console.error("Error generating style tags:", error);
      res.status(500).json({ 
        success: false,
        error: "Failed to generate style tags",
        details: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  });

  // Python Web Scraping Agent Endpoints
  
  // Search products using style analysis from GPT
  app.post("/api/python-agents/search-by-style", async (req, res) => {
    try {
      const { styleAnalysis, gender = 'unisex', maxResults = 20 } = req.body;
      
      if (!styleAnalysis) {
        return res.status(400).json({
          success: false,
          error: "Style analysis is required"
        });
      }
      
      console.log(`[PythonAgents] Style-based search for gender: ${gender}`);
      
      const result = await pythonAgentService.searchByStyleAnalysis(
        styleAnalysis,
        gender,
        maxResults
      );
      
      if (result.success) {
        // Convert to TrendLens format for consistency
        const trendLensProducts = pythonAgentService.convertToTrendLensFormat(result.products);
        
        res.json({
          ...result,
          trendLensProducts,
          message: `Found ${result.products.length} products from web scraping agents`
        });
      } else {
        res.status(500).json(result);
      }
      
    } catch (error: any) {
      console.error("[PythonAgents] Style search error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to search using Python agents"
      });
    }
  });
  
  // Search products using direct query
  app.post("/api/python-agents/search-by-query", async (req, res) => {
    try {
      const { query, gender = 'unisex', maxResults = 20 } = req.body;
      
      if (!query) {
        return res.status(400).json({
          success: false,
          error: "Search query is required"
        });
      }
      
      console.log(`[PythonAgents] Direct search for: ${query}`);
      
      const result = await pythonAgentService.searchByQuery(
        query,
        gender,
        maxResults
      );
      
      if (result.success) {
        // Convert to TrendLens format for consistency
        const trendLensProducts = pythonAgentService.convertToTrendLensFormat(result.products);
        
        res.json({
          ...result,
          trendLensProducts,
          message: `Found ${result.products.length} products from web scraping agents`
        });
      } else {
        res.status(500).json(result);
      }
      
    } catch (error: any) {
      console.error("[PythonAgents] Query search error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to search using Python agents"
      });
    }
  });
  
  // Get Python agent system status
  app.get("/api/python-agents/status", async (req, res) => {
    try {
      const status = await pythonAgentService.getSystemStatus();
      res.json(status);
    } catch (error: any) {
      console.error("[PythonAgents] Status check error:", error);
      res.status(500).json({
        status: 'error',
        error: error.message || "Failed to get system status"
      });
    }
  });
  
  // Test a single source (for debugging)
  app.post("/api/python-agents/test-source", async (req, res) => {
    try {
      const { sourceName, query = 'black hoodie' } = req.body;
      
      if (!sourceName) {
        return res.status(400).json({
          success: false,
          error: "Source name is required"
        });
      }
      
      console.log(`[PythonAgents] Testing source: ${sourceName}`);
      
      const result = await pythonAgentService.testSource(sourceName, query);
      res.json(result);
      
    } catch (error: any) {
      console.error("[PythonAgents] Source test error:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Failed to test source"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}