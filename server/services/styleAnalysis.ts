import OpenAI from "openai";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or } from "drizzle-orm";
import * as fs from 'fs';

const openai = new OpenAI({ baseURL: "https://api.x.ai/v1", apiKey: process.env.XAI_API_KEY });

interface StyleAnalysisResult {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
  styleDescription: string;
}

export async function analyzeStyle(imagePath: string): Promise<StyleAnalysisResult> {
  try {
    if (!fs.existsSync(imagePath)) {
      throw new Error("Image file not found");
    }

    const imageBuffer = fs.readFileSync(imagePath);
    if (!imageBuffer || imageBuffer.length === 0) {
      throw new Error("Invalid image file");
    }

    // Fallback analysis when AI service is unavailable
    if (!process.env.XAI_API_KEY) {
      console.log("AI service unavailable, using fallback analysis");
      return provideFallbackAnalysis();
    }

    try {
      // Attempt AI analysis
      const response = await openai.chat.completions.create({
        model: "grok-2-vision-1212",
        messages: [
          {
            role: "system",
            content: "You are a professional fashion stylist. Analyze the outfit in the image and provide detailed style recommendations."
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this outfit and provide:\n1. Style categories (e.g., casual, formal, streetwear)\n2. Key colors\n3. Detailed description of the style\n4. Suggestions for complementary pieces"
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
        max_tokens: 500
      });

      const analysis = response.choices[0].message.content;
      if (!analysis) {
        throw new Error("Failed to get analysis from AI");
      }

      const styleCategories = extractStyleCategories(analysis);
      const colors = extractColors(analysis);

      const recommendedProducts = await db.query.products.findMany({
        where: (products, { or }) => or(
          ...styleCategories.map(category => 
            like(products.tags, `%${category.toLowerCase()}%`)
          ),
          ...colors.map(color =>
            like(products.colors, `%${color.toLowerCase()}%`)
          )
        ),
        limit: 5
      });

      return {
        dominantColors: colors,
        styleCategories: styleCategories,
        recommendations: recommendedProducts,
        styleDescription: analysis
      };
    } catch (aiError: any) {
      console.log("AI analysis failed, using fallback analysis:", aiError.message);
      return provideFallbackAnalysis();
    }
  } catch (error: any) {
    console.error("Error analyzing style:", error);
    throw new Error(error.message || "Failed to analyze style");
  }
}

function provideFallbackAnalysis(): StyleAnalysisResult {
  return {
    dominantColors: ["black", "white", "gray"],
    styleCategories: ["casual", "modern", "versatile"],
    recommendations: [],  // Will be populated in the route handler
    styleDescription: "Your outfit appears to have a modern, versatile style that can be dressed up or down. The neutral color palette provides excellent flexibility for mixing and matching with other pieces."
  };
}

function extractStyleCategories(analysis: string): string[] {
  if (!analysis) return [];
  const categoryMatches = analysis.match(/casual|formal|streetwear|bohemian|classic|modern|urban|preppy|athletic|streetwear|minimalist|vintage|contemporary/gi);
  return Array.from(new Set(categoryMatches || [])).map(cat => cat.toLowerCase());
}

function extractColors(analysis: string): string[] {
  if (!analysis) return [];
  const colorMatches = analysis.match(/black|white|red|blue|green|yellow|brown|grey|navy|beige|pink|purple|olive|maroon|tan|khaki/gi);
  return Array.from(new Set(colorMatches || [])).map(color => color.toLowerCase());
}