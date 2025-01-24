import OpenAI from "openai";
import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or, and, eq } from "drizzle-orm";
import * as fs from 'fs';

const openai = new OpenAI({ baseURL: "https://api.x.ai/v1", apiKey: process.env.XAI_API_KEY });

interface StyleAnalysisResult {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
  styleDescription: string;
  outfitBreakdown: {
    topwear?: {
      type: string;
      style: string;
      fit: string;
      material?: string;
    };
    bottomwear?: {
      type: string;
      style: string;
      fit: string;
      material?: string;
    };
    footwear?: {
      type: string;
      style: string;
    };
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
            Your task is to provide a comprehensive analysis of the outfit, focusing on specific garment details, fit, and styling elements.
            Break down each piece and suggest complementary items that would enhance the existing style.`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Analyze this outfit in detail and provide the following information in a structured format:

1. Detailed Outfit Breakdown:
   - Top: Describe type (e.g., t-shirt, sweater), fit (loose, fitted), material if visible, and any notable design elements
   - Bottom: Specify type (e.g., jeans, trousers), fit style, and material
   - Footwear: Detail the style and type
   - Accessories: List any visible accessories

2. Style Analysis:
   - Identify the specific style categories (e.g., minimalist streetwear, smart casual)
   - Note the fit preferences shown in the outfit
   - Describe how the pieces work together

3. Color Analysis:
   - List the main colors used
   - Describe how the colors are coordinated

4. Specific Recommendations:
   - Suggest complementary pieces that would work with existing items
   - Recommend alternatives for each main piece
   - Propose accessories that would enhance the look

5. Styling Tips:
   - Provide specific advice for styling these pieces differently
   - Suggest ways to elevate the current look`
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
  try {
    const recommendations: any[] = [];

    // Helper function to get complementary colors
    const getComplementaryColors = (color: string) => {
      // Simple complementary color mapping
      const complementary: Record<string, string[]> = {
        'black': ['white', 'gray', 'beige'],
        'white': ['black', 'navy', 'gray'],
        'blue': ['brown', 'beige', 'gray'],
        'brown': ['blue', 'white', 'cream'],
        // Add more color combinations as needed
      };
      return complementary[color.toLowerCase()] || [];
    };

    // Find complementary pieces based on the outfit breakdown
    if (outfitBreakdown.topwear) {
      // Find complementary bottoms
      const complementaryBottoms = await db.query.products.findMany({
        where: (products, { or, and }) => and(
          or(
            like(products.category, '%pants%'),
            like(products.category, '%skirt%'),
            like(products.category, '%shorts%')
          ),
          or(
            ...styleCategories.map(category => 
              like(products.tags, `%${category.toLowerCase()}%`)
            ),
            ...colors.flatMap(color => 
              getComplementaryColors(color).map(complementary =>
                like(products.colors, `%${complementary}%`)
              )
            )
          )
        ),
        limit: 2
      });
      recommendations.push(...complementaryBottoms);
    }

    if (outfitBreakdown.bottomwear) {
      // Find complementary tops
      const complementaryTops = await db.query.products.findMany({
        where: (products, { or, and }) => and(
          or(
            like(products.category, '%shirt%'),
            like(products.category, '%sweater%'),
            like(products.category, '%jacket%')
          ),
          or(
            ...styleCategories.map(category => 
              like(products.tags, `%${category.toLowerCase()}%`)
            ),
            ...colors.flatMap(color => 
              getComplementaryColors(color).map(complementary =>
                like(products.colors, `%${complementary}%`)
              )
            )
          )
        ),
        limit: 2
      });
      recommendations.push(...complementaryTops);
    }

    // Always suggest accessories
    const accessories = await db.query.products.findMany({
      where: (products, { and, or }) => and(
        like(products.category, '%accessory%'),
        or(
          ...styleCategories.map(category => 
            like(products.tags, `%${category.toLowerCase()}%`)
          )
        )
      ),
      limit: 1
    });
    recommendations.push(...accessories);

    return recommendations;
  } catch (error) {
    console.error("Error finding relevant products:", error);
    return [];
  }
}

function provideFallbackAnalysis(): StyleAnalysisResult {
  return {
    dominantColors: ["black", "white", "gray"],
    styleCategories: ["casual", "modern", "versatile"],
    recommendations: [],
    styleDescription: "Your outfit appears to have a modern, versatile style suitable for various occasions.",
    outfitBreakdown: {
      topwear: {
        type: "Cannot determine",
        style: "Cannot determine",
        fit: "Cannot determine"
      },
      bottomwear: {
        type: "Cannot determine",
        style: "Cannot determine",
        fit: "Cannot determine"
      },
      footwear: {
        type: "Cannot determine",
        style: "Cannot determine"
      },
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

  // Extract top details
  const topSection = analysis.match(/top:?\s*([^\.]+(?:\.[^\.]+)*)/i);
  if (topSection) {
    const topText = topSection[1];
    breakdown.topwear = {
      type: extractDetail(topText, 'type', ['shirt', 'sweater', 'jacket', 't-shirt', 'blouse']),
      style: extractDetail(topText, 'style', ['casual', 'formal', 'relaxed', 'structured']),
      fit: extractDetail(topText, 'fit', ['loose', 'fitted', 'oversized', 'slim']),
      material: extractDetail(topText, 'material', ['cotton', 'wool', 'denim', 'silk', 'leather'])
    };
  }

  // Extract bottom details
  const bottomSection = analysis.match(/bottom:?\s*([^\.]+(?:\.[^\.]+)*)/i);
  if (bottomSection) {
    const bottomText = bottomSection[1];
    breakdown.bottomwear = {
      type: extractDetail(bottomText, 'type', ['jeans', 'trousers', 'pants', 'skirt', 'shorts']),
      style: extractDetail(bottomText, 'style', ['casual', 'formal', 'relaxed', 'structured']),
      fit: extractDetail(bottomText, 'fit', ['loose', 'fitted', 'slim', 'straight', 'skinny']),
      material: extractDetail(bottomText, 'material', ['denim', 'cotton', 'wool', 'leather'])
    };
  }

  // Extract footwear details
  const footwearSection = analysis.match(/(?:footwear|shoes):?\s*([^\.]+(?:\.[^\.]+)*)/i);
  if (footwearSection) {
    const footwearText = footwearSection[1];
    breakdown.footwear = {
      type: extractDetail(footwearText, 'type', ['sneakers', 'boots', 'loafers', 'sandals']),
      style: extractDetail(footwearText, 'style', ['casual', 'formal', 'athletic', 'dressy'])
    };
  }

  // Extract accessories
  const accessoriesSection = analysis.match(/accessories:?\s*([^\.]+(?:\.[^\.]+)*)/i);
  if (accessoriesSection) {
    breakdown.accessories = accessoriesSection[1]
      .split(',')
      .map((item: string) => item.trim())
      .filter((item: string) => item.length > 0 && item.toLowerCase() !== 'none');
  }

  return breakdown;
}

function extractDetail(text: string, type: string, possibilities: string[]): string {
  for (const possibility of possibilities) {
    if (text.toLowerCase().includes(possibility.toLowerCase())) {
      return possibility;
    }
  }
  return 'unspecified';
}

function extractStyleCategories(analysis: string): string[] {
  if (!analysis) return [];
  const categoryMatches = analysis.match(/casual|formal|streetwear|bohemian|classic|modern|urban|preppy|athletic|minimalist|vintage|contemporary|business casual|smart casual|chic|trendy|elegant|sophisticated/gi);
  return Array.from(new Set(categoryMatches || [])).map(cat => cat.toLowerCase());
}

function extractColors(analysis: string): string[] {
  if (!analysis) return [];
  const colorMatches = analysis.match(/black|white|red|blue|green|yellow|brown|grey|navy|beige|pink|purple|olive|maroon|tan|khaki|charcoal|cream|burgundy|forest green|silver|gold|copper|bronze/gi);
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