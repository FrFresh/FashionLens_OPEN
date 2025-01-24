import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or, and } from "drizzle-orm";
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
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

export function registerRoutes(app: Express): Server {
  // Style Analysis API with enhanced product matching
  app.post("/api/style-analysis", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "Please upload an image file" });
      }

      try {
        // Analyze the style with detailed breakdown
        const analysis = await analyzeStyle(req.file.path);

        // Send the complete analysis response
        res.json({
          message: "Style analysis completed successfully",
          analysis: {
            ...analysis,
          }
        });

        // Clean up uploaded file
        fs.unlink(req.file.path, (err) => {
          if (err) console.error("Error removing uploaded file:", err);
        });
      } catch (analysisError: any) {
        console.error("Analysis error:", analysisError);
        res.status(500).json({
          message: "Failed to analyze style. Please try again.",
          error: analysisError.message
        });
      }
    } catch (error: any) {
      console.error("Error in style analysis:", error);
      res.status(500).json({
        message: "Failed to process the image. Please try again.",
        error: error.message
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}