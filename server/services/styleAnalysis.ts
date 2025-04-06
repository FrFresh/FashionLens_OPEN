import OpenAI from "openai";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or } from "drizzle-orm";
import * as fs from 'fs';
import * as path from 'path';

// Define types for style analysis
interface StyleAnalysisResult {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
}

interface StyleAnalysisFormatted {
  colorPalette: string[];
  fit: string;
  aesthetic: string;
}

// Track the last uploaded image path for debugging
let lastUploadedImagePath: string | null = null;

// Set up AI client based on available API keys
let openaiClient: OpenAI;
let visionModel: string;
let isOpenAI = false;

// Use OpenAI as our primary AI provider
if (process.env.OPENAI_API_KEY) {
  console.log("Using OpenAI GPT-4 Vision for style analysis");
  openaiClient = new OpenAI({ 
    apiKey: process.env.OPENAI_API_KEY 
  });
  // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
  visionModel = "gpt-4o";  
  isOpenAI = true;
} else if (process.env.XAI_API_KEY) {
  console.log("Using xAI's Grok vision models for analysis");
  openaiClient = new OpenAI({ 
    baseURL: "https://api.x.ai/v1", 
    apiKey: process.env.XAI_API_KEY
  });
  visionModel = "grok-2-vision-1212";
} else {
  console.error("No AI API keys configured - analysis will fail");
  // Initialize with empty key to avoid TypeScript errors
  openaiClient = new OpenAI({ apiKey: "" });
  visionModel = "gpt-4-vision-preview";
}

// Function to get the last uploaded image path
export function setLastUploadedImage(imagePath: string) {
  lastUploadedImagePath = imagePath;
  console.log("Set last uploaded image path:", lastUploadedImagePath);
}

// Function to analyze the last uploaded image without a new upload
export async function analyzeLastUploadedImage(): Promise<StyleAnalysisFormatted | null> {
  if (!lastUploadedImagePath) {
    console.error("No last uploaded image available");
    return null;
  }
  
  // Check if the file exists
  if (!fs.existsSync(lastUploadedImagePath)) {
    console.error(`File not found: ${lastUploadedImagePath}`);
    return null;
  }
  
  console.log(`Analyzing last uploaded image: ${lastUploadedImagePath}`);
  
  try {
    // Use the existing analyzeStyleFormatted function
    return await analyzeStyleFormatted(lastUploadedImagePath);
  } catch (error) {
    console.error("Error analyzing last uploaded image:", error);
    return {
      colorPalette: [],
      fit: "Error analyzing image",
      aesthetic: "Error analyzing image"
    };
  }
}

export async function analyzeStyleFormatted(imagePath: string): Promise<StyleAnalysisFormatted> {
  try {
    const imageBuffer = fs.readFileSync(imagePath);

    console.log(`Using ${isOpenAI ? 'OpenAI GPT-4 Vision' : 'xAI Grok vision'} for structured style analysis`);
    
    const response = await openaiClient.chat.completions.create({
      model: visionModel,
      messages: [
        {
          role: "system",
          content: `You are a fashion expert specializing in personal style analysis. 
          Analyze outfits with specific attention to:
          1. Color palette and combinations
          2. Specific clothing types and their distinctive features
          3. Fit and silhouette (loose, tight, oversized, fitted, etc.)
          4. Overall style direction and aesthetic (minimalist, streetwear, casual, preppy, etc.)
          Provide factual, detailed observations that can be used for matching similar items.`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this outfit and provide the following details in JSON format:

1. A list of dominant colors in the outfit (use standard color names)
2. The fit of the clothing (loose, tight, oversized, fitted, relaxed, etc.)
3. The overall aesthetic (minimalist, streetwear, casual, preppy, bohemian, etc.)

Return ONLY a JSON object with this exact structure:
{
  "colorPalette": ["color1", "color2", "color3"],
  "fit": "description of the fit",
  "aesthetic": "overall style aesthetic"
}

Do not include any other text in your response besides this JSON.`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBuffer.toString('base64')}`
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: isOpenAI ? 1000 : 500
    });

    const analysis = response.choices[0].message.content;
    if (!analysis) {
      throw new Error("Failed to analyze image");
    }

    console.log("Raw AI response:", analysis);

    // Parse the JSON response
    const parsedAnalysis = JSON.parse(analysis);
    
    return {
      colorPalette: parsedAnalysis.colorPalette || [],
      fit: parsedAnalysis.fit || "unknown",
      aesthetic: parsedAnalysis.aesthetic || "unknown"
    };

  } catch (error: any) {
    console.error("Style analysis error:", error);
    return {
      colorPalette: [],
      fit: "Error analyzing fit",
      aesthetic: "Error analyzing aesthetic"
    };
  }
}

export async function analyzeStyle(imagePath: string): Promise<StyleAnalysisResult> {
  try {
    const imageBuffer = fs.readFileSync(imagePath);

    console.log(`Using ${isOpenAI ? 'OpenAI GPT-4 Vision' : 'xAI Grok vision'} for detailed style analysis`);
    
    const response = await openaiClient.chat.completions.create({
      model: visionModel,
      messages: [
        {
          role: "system",
          content: `You are a fashion expert specializing in personal style analysis. 
          Analyze outfits with specific attention to:
          1. Color palette and combinations
          2. Specific clothing types and their distinctive features
          3. Fit and silhouette
          4. Overall style direction and aesthetic
          Provide factual, detailed observations that can be used for matching similar items.`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this outfit and provide the following details:

1. Identify 3-4 dominant colors in the outfit (use standard color names)
2. List 2-3 specific style categories that best describe this look (e.g., minimalist streetwear, modern workwear, etc.)

Format your response exactly like this:

COLORS:
- [color 1]
- [color 2]
- [color 3]

STYLE CATEGORIES:
- [category 1]
- [category 2]`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${imageBuffer.toString('base64')}`
              }
            }
          ]
        }
      ],
      max_tokens: isOpenAI ? 1000 : 500
    });

    const analysis = response.choices[0].message.content;
    if (!analysis) {
      throw new Error("Failed to analyze image");
    }

    console.log("Raw AI response:", analysis); // Add logging for debugging

    // Parse colors section with better error handling
    let dominantColors: string[] = [];
    let styleCategories: string[] = [];

    try {
      const colorSection = analysis.match(/COLORS:\n([\s\S]*?)(?=\n\nSTYLE|$)/i);
      if (colorSection && colorSection[1]) {
        dominantColors = colorSection[1]
          .split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(Boolean)
          .map(color => color.toLowerCase());
      }

      const categorySection = analysis.match(/STYLE CATEGORIES:\n([\s\S]*?)$/i);
      if (categorySection && categorySection[1]) {
        styleCategories = categorySection[1]
          .split('\n')
          .map(line => line.replace(/^-\s*/, '').trim())
          .filter(Boolean)
          .map(category => category.toLowerCase());
      }
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      console.log("Raw AI response:", analysis);
      throw new Error("Failed to parse style analysis results");
    }

    // Validate we have at least some results
    if (dominantColors.length === 0 && styleCategories.length === 0) {
      throw new Error("Could not extract style information from the image");
    }

    // Get recommendations based on both colors and style categories
    const recommendations = await getRecommendations(dominantColors, styleCategories);

    return {
      dominantColors,
      styleCategories,
      recommendations
    };

  } catch (error: any) {
    console.error("Style analysis error:", error);
    throw new Error(error.message || "Failed to analyze style");
  }
}

async function getRecommendations(colors: string[], categories: string[]): Promise<any[]> {
  try {
    if (!colors.length && !categories.length) return [];

    // Create conditions for both colors and categories
    const colorConditions = colors.map(color => like(products.colors, `%${color}%`));
    const categoryConditions = categories.flatMap(category => {
      const words = category.split(/\s+/);
      return words.map(word => like(products.tags, `%${word}%`));
    });

    // Combine all conditions
    const allConditions = [...colorConditions, ...categoryConditions];
    if (allConditions.length === 0) return [];

    // Find products that match the style categories and colors
    const matchingProducts = await db
      .select()
      .from(products)
      .where(or(...allConditions))
      .limit(3);

    // Format the recommendations
    console.log("Found matching products:", matchingProducts);
    
    if (!Array.isArray(matchingProducts)) {
      console.error("Expected array of products, got:", typeof matchingProducts);
      return [];
    }

    return matchingProducts.map(product => ({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      imageUrl: product.imageUrl
    }));

  } catch (error) {
    console.error("Error getting recommendations:", error);
    return [];
  }
}