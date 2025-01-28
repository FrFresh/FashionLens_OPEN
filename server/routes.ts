import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or } from "drizzle-orm";
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { analyzeStyle } from "./services/styleAnalysis";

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

      // Check if OpenAI API key is available
      if (!process.env.OPENAI_API_KEY) {
        throw new Error("OpenAI API key is not configured");
      }

      // Analyze the style
      const analysis = await analyzeStyle(uploadedFilePath);

      // Send response
      res.json({
        success: true,
        message: "Style analysis completed successfully",
        analysis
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
      // Clean up uploaded file
      if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
        fs.unlink(uploadedFilePath, (err) => {
          if (err) console.error("Error removing uploaded file:", err);
        });
      }
    }
  });

  // Get available products
  app.get("/api/products", async (req, res) => {
    try {
      const allProducts = await db.query.products.findMany();
      res.json({ success: true, products: allProducts });
    } catch (error: any) {
      console.error("Error fetching products:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch products"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}