import OpenAI from "openai";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or } from "drizzle-orm";
import * as fs from 'fs';

const openai = new OpenAI();

interface StyleAnalysisResult {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
  styleDescription: string;
}

export async function analyzeStyle(imagePath: string): Promise<StyleAnalysisResult> {
  try {
    // Analyze image using OpenAI's vision model
    const response = await openai.chat.completions.create({
      model: "gpt-4-vision-preview",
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
                url: `data:image/jpeg;base64,${Buffer.from(fs.readFileSync(imagePath)).toString('base64')}`
              }
            }
          ]
        }
      ],
      max_tokens: 500
    });

    const analysis = response.choices[0].message.content;
    if (!analysis) {
      throw new Error("Failed to get analysis from OpenAI");
    }

    // Parse the AI response to extract structured data
    const styleCategories = extractStyleCategories(analysis);
    const colors = extractColors(analysis);

    // Find matching products based on style categories and colors
    const recommendedProducts = await db.query.products.findMany({
      where: (products, { or, and, like }) => or(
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
  } catch (error) {
    console.error("Error analyzing style:", error);
    throw new Error("Failed to analyze style");
  }
}

function extractStyleCategories(analysis: string): string[] {
  if (!analysis) return [];
  const categoryMatches = analysis.match(/casual|formal|streetwear|bohemian|classic|modern|urban|preppy|athletic/gi);
  return [...new Set(categoryMatches || [])].map(cat => cat.toLowerCase());
}

function extractColors(analysis: string): string[] {
  if (!analysis) return [];
  const colorMatches = analysis.match(/black|white|red|blue|green|yellow|brown|grey|navy|beige|pink|purple/gi);
  return [...new Set(colorMatches || [])].map(color => color.toLowerCase());
}