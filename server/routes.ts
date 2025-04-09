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
  analyzeLastUploadedImage 
} from "./services/styleAnalysis";
import { getFarfetchRecommendations } from './services/farfetchApi';
import { getAsosRecommendations } from './services/asosApi';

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

      // Check if OpenAI or XAI API key is available
      if (!process.env.XAI_API_KEY && !process.env.OPENAI_API_KEY) {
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

      // Check if OpenAI or XAI API key is available
      if (!process.env.XAI_API_KEY && !process.env.OPENAI_API_KEY) {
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

  // Get product recommendations based on colors, style categories, and gender
  app.get("/api/recommendations", async (req, res) => {
    try {
      // Extract query parameters
      const colors = req.query['colors[]'] 
        ? Array.isArray(req.query['colors[]']) 
          ? req.query['colors[]'] as string[] 
          : [req.query['colors[]'] as string]
        : [];
        
      const categories = req.query['categories[]']
        ? Array.isArray(req.query['categories[]']) 
          ? req.query['categories[]'] as string[]
          : [req.query['categories[]'] as string]
        : [];
      
      const gender = req.query.gender as string || 'ambiguous';
      
      console.log(`Fetching recommendations with: colors=${colors.join(',')}, categories=${categories.join(',')}, gender=${gender}`);
      
      // If no parameters are provided, return an empty response instead of error
      // This makes the API more robust when the client sends incomplete requests
      if (colors.length === 0 && categories.length === 0) {
        console.log("No colors or style categories provided in request. Returning empty recommendations.");
        return res.json({
          success: true,
          message: "No style parameters provided. Returned empty recommendations.",
          recommendations: []
        });
      }
      
      // Array to hold all product recommendations
      let allRecommendations = [];
      
      // 1. First fetch from Farfetch (up to 3 products)
      try {
        console.log("Fetching recommendations from Farfetch...");
        const farfetchRecommendations = await getFarfetchRecommendations(colors, categories, gender);
        
        if (farfetchRecommendations.length > 0) {
          console.log(`Found ${farfetchRecommendations.length} recommendations from Farfetch`);
          allRecommendations.push(...farfetchRecommendations);
        }
      } catch (farfetchError) {
        console.error("Error fetching from Farfetch:", farfetchError);
      }
      
      // 2. Then fetch from ASOS (up to 3 products)
      try {
        console.log("Fetching recommendations from ASOS...");
        const asosRecommendations = await getAsosRecommendations(colors, categories, gender);
        
        if (asosRecommendations.length > 0) {
          console.log(`Found ${asosRecommendations.length} recommendations from ASOS`);
          allRecommendations.push(...asosRecommendations);
        }
      } catch (asosError) {
        console.error("Error fetching from ASOS:", asosError);
      }
      
      // 3. If both APIs returned no results, try the database
      if (allRecommendations.length === 0) {
        console.log("No API results, searching database...");
        
        // Create conditions for both colors and categories
        const colorConditions = colors.map(color => like(products.colors, `%${color}%`));
        const categoryConditions = categories.flatMap(category => {
          const words = category.split(/\s+/);
          return words.map(word => like(products.tags, `%${word}%`));
        });
        
        // Combine all conditions
        const allConditions = [...colorConditions, ...categoryConditions];
        
        if (allConditions.length > 0) {
          // Find products that match the style categories and colors
          const dbProducts = await db
            .select()
            .from(products)
            .where(or(...allConditions))
            .limit(6);
          
          if (dbProducts && dbProducts.length > 0) {
            console.log(`Found ${dbProducts.length} matching products in database`);
            
            // Format the recommendations
            allRecommendations = dbProducts.map(product => ({
              id: product.id,
              name: product.name,
              brand: product.brand,
              price: product.price,
              imageUrl: product.imageUrl,
              description: product.description || "No description available",
              tags: categories,
              colors: colors
            }));
          }
        }
      }
      
      // Return the recommendations (up to 6)
      res.json({
        success: true,
        message: `Found ${allRecommendations.length} product recommendations`,
        recommendations: allRecommendations.slice(0, 6)
      });
      
    } catch (error: any) {
      console.error("Error fetching product recommendations:", error);
      res.status(500).json({
        success: false,
        message: error.message || "Failed to fetch product recommendations",
        recommendations: []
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

  const httpServer = createServer(app);
  return httpServer;
}