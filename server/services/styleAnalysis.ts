import OpenAI from "openai";
import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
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
  outfitBreakdown: {
    topwear?: string;
    bottomwear?: string;
    footwear?: string;
    accessories?: string[];
  };
  stylingTips: string[];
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
      // Attempt AI analysis with improved prompt
      const response = await openai.chat.completions.create({
        model: "grok-2-vision-1212",
        messages: [
          {
            role: "system",
            content: `You are an expert fashion stylist specializing in detailed outfit analysis and personalized recommendations. 
            Break down the outfit into specific components and provide tailored style suggestions.`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Please provide a detailed analysis of this outfit with the following structure:
                1. Break down each component of the outfit (top, bottom, footwear, accessories)
                2. Identify specific style elements (e.g., fit, cut, styling choices)
                3. List the dominant colors and patterns
                4. Categorize the overall style (e.g., business casual, streetwear)
                5. Suggest 3-4 specific complementary pieces that would work well with this outfit
                6. Provide 2-3 styling tips for enhancing this look`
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
        max_tokens: 1000
      });

      const analysis = response.choices[0].message.content;
      if (!analysis) {
        throw new Error("Failed to get analysis from AI");
      }

      // Parse the detailed AI response
      const outfitBreakdown = extractOutfitBreakdown(analysis);
      const styleCategories = extractStyleCategories(analysis);
      const colors = extractColors(analysis);
      const stylingTips = extractStylingTips(analysis);

      // Find matching products based on detailed analysis
      const recommendedProducts = await findRelevantProducts(
        styleCategories,
        colors,
        outfitBreakdown
      );

      return {
        dominantColors: colors,
        styleCategories: styleCategories,
        recommendations: recommendedProducts,
        styleDescription: analysis,
        outfitBreakdown,
        stylingTips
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

async function findRelevantProducts(
  styleCategories: string[],
  colors: string[],
  outfitBreakdown: any
): Promise<any[]> {
  // Query products that complement the current outfit
  const recommendations = await db.query.products.findMany({
    where: (products, { or, and }) => or(
      // Match by style categories
      ...styleCategories.map(category => 
        like(products.tags, `%${category.toLowerCase()}%`)
      ),
      // Match by complementary colors
      ...colors.map(color =>
        like(products.colors, `%${color.toLowerCase()}%`)
      ),
      // Match by missing outfit components
      // If no footwear is detected, prioritize footwear recommendations
      !outfitBreakdown.footwear && like(products.category, '%shoes%'),
      // If no accessories detected, suggest some
      (!outfitBreakdown.accessories || outfitBreakdown.accessories.length === 0) && 
        like(products.category, '%accessory%')
    ),
    limit: 5
  });

  return recommendations;
}

function provideFallbackAnalysis(): StyleAnalysisResult {
  return {
    dominantColors: ["black", "white", "gray"],
    styleCategories: ["casual", "modern", "versatile"],
    recommendations: [],
    styleDescription: "Your outfit appears to have a modern, versatile style that can be dressed up or down. The neutral color palette provides excellent flexibility for mixing and matching with other pieces.",
    outfitBreakdown: {
      topwear: "Cannot determine",
      bottomwear: "Cannot determine",
      footwear: "Cannot determine",
      accessories: []
    },
    stylingTips: [
      "Consider adding accessories to enhance the look",
      "Experiment with layering to add depth to the outfit"
    ]
  };
}

function extractOutfitBreakdown(analysis: string): any {
  const breakdown: any = {};

  // Extract top
  const topMatch = analysis.match(/top:?\s*([^\.]+)/i);
  if (topMatch) breakdown.topwear = topMatch[1].trim();

  // Extract bottom
  const bottomMatch = analysis.match(/bottom:?\s*([^\.]+)/i);
  if (bottomMatch) breakdown.bottomwear = bottomMatch[1].trim();

  // Extract footwear
  const footwearMatch = analysis.match(/shoes:?\s*([^\.]+)/i);
  if (footwearMatch) breakdown.footwear = footwearMatch[1].trim();

  // Extract accessories
  const accessoriesMatch = analysis.match(/accessories:?\s*([^\.]+)/i);
  if (accessoriesMatch) {
    breakdown.accessories = accessoriesMatch[1]
      .split(',')
      .map((item: string) => item.trim())
      .filter((item: string) => item.length > 0);
  }

  return breakdown;
}

function extractStyleCategories(analysis: string): string[] {
  if (!analysis) return [];
  const categoryMatches = analysis.match(/casual|formal|streetwear|bohemian|classic|modern|urban|preppy|athletic|streetwear|minimalist|vintage|contemporary|business casual|smart casual/gi);
  return Array.from(new Set(categoryMatches || [])).map(cat => cat.toLowerCase());
}

function extractColors(analysis: string): string[] {
  if (!analysis) return [];
  const colorMatches = analysis.match(/black|white|red|blue|green|yellow|brown|grey|navy|beige|pink|purple|olive|maroon|tan|khaki|charcoal|cream|burgundy|forest green/gi);
  return Array.from(new Set(colorMatches || [])).map(color => color.toLowerCase());
}

function extractStylingTips(analysis: string): string[] {
  const tips: string[] = [];

  // Look for styling tips section
  const tipsMatch = analysis.match(/styling tips?:?\s*([^\.]+(?:\.[^\.]+)*)/i);
  if (tipsMatch) {
    const tipsText = tipsMatch[1];
    tips.push(...tipsText.split(/\d\.|\n/).map(tip => tip.trim()).filter(tip => tip.length > 0));
  }

  // If no explicit tips found, look for suggestions
  if (tips.length === 0) {
    const suggestionsMatch = analysis.match(/suggest(?:ions?|ed):?\s*([^\.]+(?:\.[^\.]+)*)/i);
    if (suggestionsMatch) {
      const suggestionsText = suggestionsMatch[1];
      tips.push(...suggestionsText.split(/\d\.|\n/).map(tip => tip.trim()).filter(tip => tip.length > 0));
    }
  }

  return tips;
}