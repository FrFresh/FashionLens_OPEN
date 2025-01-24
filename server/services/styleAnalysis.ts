import OpenAI from "openai";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or, and } from "drizzle-orm";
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
      details: string[];
      color: string;
      fit: string;
      style: string;
      brand?: string;
      similar_items?: string[];
    };
    bottomwear?: {
      type: string;
      details: string[];
      color: string;
      fit: string;
      style: string;
      brand?: string;
      similar_items?: string[];
    };
    footwear?: {
      type: string;
      details: string[];
      color: string;
      style: string;
      brand?: string;
      similar_items?: string[];
    };
    accessories?: {
      type: string;
      details: string[];
      brand?: string;
    }[];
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

    try {
      const response = await openai.chat.completions.create({
        model: "grok-2-vision-1212",
        messages: [
          {
            role: "system",
            content: `You are a professional fashion analyst and personal stylist with expertise in identifying specific clothing items, brands, and styles. Your task is to:
            1. Analyze the outfit with precise attention to detail and brand recognition
            2. Break down each garment's specific characteristics including brand if recognizable
            3. Identify exact styles and potential brands for similar items
            4. Suggest specific complementary pieces that would pair well with the actual items shown
            5. Consider the overall style, fit, and proportion when making recommendations`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Please analyze this outfit and provide a detailed response following this exact structure:

1. DETAILED GARMENT ANALYSIS
Top:
- Exact garment type and potential brand
- Specific fit description (e.g., "slim-fit", "oversized")
- Material and construction details
- Exact color and any patterns/details
- Price range and quality level
- Similar brands and items

Bottom:
- Precise garment type and potential brand
- Fit characteristics
- Material composition and quality
- Color and finish details
- Price range and quality level
- Similar brands and items

Footwear:
- Specific shoe type and potential brand
- Style details and distinguishing features
- Material and construction quality
- Color and finish specifics
- Price range and quality level
- Similar brands and items

Accessories:
- List all visible accessories with brands if identifiable
- Materials, colors, and quality assessment
- Similar items and brands

2. STYLE PROFILE
- Exact style categories this outfit represents
- Specific brands that align with this style
- Price point range for this level of clothing
- Target demographic and occasion suitability

3. SPECIFIC RECOMMENDATIONS
- Exact alternative pieces that would work with these items
- Complementary items to enhance the existing look
- Actual brand and product suggestions
- Price points for recommended items

4. STYLING ADVICE
- Specific ways to style these exact pieces differently
- Additional items that would enhance this particular outfit
- Seasonal adaptations for these specific pieces`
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

      // Extract detailed outfit information
      const outfitBreakdown = extractDetailedOutfitBreakdown(analysis);
      const styleCategories = extractStyleCategories(analysis);
      const dominantColors = extractDetailedColors(analysis);
      const stylingTips = extractStylingTips(analysis);

      // Find matching and complementary products based on detailed analysis
      const recommendedProducts = await findRelevantProducts(styleCategories, dominantColors, outfitBreakdown);

      return {
        dominantColors,
        styleCategories,
        recommendations: recommendedProducts,
        styleDescription: analysis,
        outfitBreakdown,
        stylingTips
      };

    } catch (aiError: any) {
      console.error("AI analysis failed:", aiError);
      throw aiError;
    }
  } catch (error: any) {
    console.error("Error analyzing style:", error);
    throw new Error(error.message || "Failed to analyze style");
  }
}

function extractDetailedOutfitBreakdown(analysis: string): any {
  const breakdown: any = {};

  // Extract top details
  const topSection = analysis.match(/Top:([^]*?)(?=Bottom:|$)/i);
  if (topSection) {
    const topText = topSection[1];
    breakdown.topwear = {
      type: extractGarmentType(topText),
      details: extractDetails(topText),
      color: extractColor(topText),
      fit: extractFit(topText),
      style: extractStyle(topText),
      brand: extractBrand(topText),
      similar_items: extractSimilarItems(topText)
    };
  }

  // Extract bottom details
  const bottomSection = analysis.match(/Bottom:([^]*?)(?=Footwear:|$)/i);
  if (bottomSection) {
    const bottomText = bottomSection[1];
    breakdown.bottomwear = {
      type: extractGarmentType(bottomText),
      details: extractDetails(bottomText),
      color: extractColor(bottomText),
      fit: extractFit(bottomText),
      style: extractStyle(bottomText),
      brand: extractBrand(bottomText),
      similar_items: extractSimilarItems(bottomText)
    };
  }

  // Extract footwear details
  const footwearSection = analysis.match(/Footwear:([^]*?)(?=Accessories:|$)/i);
  if (footwearSection) {
    const footwearText = footwearSection[1];
    breakdown.footwear = {
      type: extractGarmentType(footwearText),
      details: extractDetails(footwearText),
      color: extractColor(footwearText),
      style: extractStyle(footwearText),
      brand: extractBrand(footwearText),
      similar_items: extractSimilarItems(footwearText)
    };
  }

  // Extract accessories
  const accessoriesSection = analysis.match(/Accessories:([^]*?)(?=STYLE PROFILE|$)/i);
  if (accessoriesSection) {
    const accessoriesText = accessoriesSection[1];
    breakdown.accessories = accessoriesText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && line !== 'Accessories:')
      .map(item => ({
        type: extractGarmentType(item),
        details: extractDetails(item),
        brand: extractBrand(item)
      }));
  }

  return breakdown;
}

function extractGarmentType(text: string): string {
  const typePatterns = [
    /(?:crew-neck|v-neck|oxford|button-down|polo|henley)\s+(?:t-shirt|shirt)/i,
    /(?:straight-leg|slim-fit|bootcut|skinny)\s+(?:jeans|pants|trousers)/i,
    /(?:leather|canvas|suede)\s+(?:sneakers|boots|shoes|loafers)/i,
    /(?:bomber|denim|leather|wool)\s+jacket/i,
    /(?:pullover|cardigan|cable-knit)\s+sweater/i
  ];

  for (const pattern of typePatterns) {
    const match = text.match(pattern);
    if (match) return match[0].toLowerCase();
  }

  const basicTypes = text.match(/(?:\w+-)*(?:shirt|jeans|pants|shoes|jacket|sweater|boots|sneakers|watch|belt|hat)\b/i);
  return basicTypes ? basicTypes[0].toLowerCase() : 'unspecified';
}

function extractDetails(text: string): string[] {
  const details = new Set<string>();
  const patterns = [
    /(?:cotton|wool|leather|denim|polyester|silk|linen|suede|canvas)/gi,
    /(?:structured|unstructured|tailored|casual|formal|distressed|washed|raw|vintage)/gi,
    /(?:contrast stitching|embroidered|printed|textured|perforated|quilted)/gi,
    /(?:button-down|zip-up|lace-up|slip-on|elasticated)/gi,
    /(?:premium|luxury|high-end|designer|quality|handmade)/gi
  ];

  patterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) matches.forEach(match => details.add(match.toLowerCase()));
  });

  return Array.from(details);
}

function extractColor(text: string): string {
  const colorPattern = /\b(?:black|white|navy|blue|red|green|brown|beige|khaki|cream|olive|grey|gray|charcoal|burgundy|maroon|tan|forest green)\b/i;
  const match = text.match(colorPattern);
  return match ? match[0].toLowerCase() : 'unspecified';
}

function extractFit(text: string): string {
  const fitPattern = /\b(?:slim|regular|loose|oversized|fitted|relaxed|straight|skinny|tailored)\b(?:\s*-?\s*fit)?/i;
  const match = text.match(fitPattern);
  return match ? match[0].toLowerCase() : 'unspecified';
}

function extractStyle(text: string): string {
  const stylePattern = /\b(?:casual|formal|streetwear|classic|modern|minimalist|vintage|athletic|business|smart|luxury|designer)\b/i;
  const match = text.match(stylePattern);
  return match ? match[0].toLowerCase() : 'unspecified';
}

function extractBrand(text: string): string | undefined {
  const brandPattern = /\b(?:nike|adidas|uniqlo|zara|h&m|levis|gap|brooks brothers|j\.?crew|ralph lauren|burberry|gucci|saint laurent|common projects|a\.?p\.?c)\b/i;
  const match = text.match(brandPattern);
  return match ? match[0].toLowerCase() : undefined;
}

function extractSimilarItems(text: string): string[] {
  const similarItemsSection = text.match(/similar(?:\s+brands?|\s+items?)?:?\s*([^.]*)/i);
  if (!similarItemsSection) return [];

  return similarItemsSection[1]
    .split(/,|\band\b/)
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

function extractStyleCategories(analysis: string): string[] {
  const styleSection = analysis.match(/STYLE PROFILE([^]*?)(?=SPECIFIC RECOMMENDATIONS|$)/i);
  if (!styleSection) return [];

  const categoryPattern = /\b(?:casual|formal|streetwear|classic|modern|minimalist|vintage|athletic|business casual|smart casual|preppy|bohemian|avant-garde|luxury|designer)\b/gi;
  const matches = styleSection[1].match(categoryPattern) || [];
  return Array.from(new Set(matches.map(match => match.toLowerCase())));
}

function extractDetailedColors(analysis: string): string[] {
  const colorMatches = analysis.match(/\b(?:black|white|navy|blue|red|green|brown|beige|khaki|cream|olive|grey|gray|charcoal|burgundy|maroon|tan|forest green)\b/gi);
  return Array.from(new Set(colorMatches || []).values()).map(color => color.toLowerCase());
}

function extractStylingTips(analysis: string): string[] {
  const stylingSection = analysis.match(/STYLING ADVICE([^]*?)$/i);
  if (!stylingSection) return [];

  return stylingSection[1]
    .split('\n')
    .map(line => line.replace(/^[(-]\s*/, '').trim())
    .filter(line => line && line !== 'STYLING ADVICE');
}

async function findRelevantProducts(
  styleCategories: string[],
  colors: string[],
  outfitBreakdown: any
): Promise<any[]> {
  const recommendations: any[] = [];

  // Helper function for complementary colors
  const getComplementaryColors = (color: string): string[] => {
    const complementaryMap: Record<string, string[]> = {
      'black': ['white', 'gray', 'silver'],
      'white': ['black', 'navy', 'gray'],
      'navy': ['white', 'gray', 'brown'],
      'gray': ['black', 'navy', 'white'],
      'brown': ['blue', 'white', 'beige'],
      'beige': ['navy', 'brown', 'olive'],
      'olive': ['white', 'beige', 'brown']
    };
    return complementaryMap[color.toLowerCase()] || [];
  };

  try {
    // Find products based on outfit components and style
    if (outfitBreakdown.topwear) {
      // Find complementary bottoms and layering pieces
      const complementaryItems = await db.query.products.findMany({
        where: and(
          or(
            like(products.category, '%pants%'),
            like(products.category, '%jacket%'),
            like(products.category, '%accessory%')
          ),
          or(
            ...styleCategories.map(category => like(products.tags, `%${category}%`)),
            ...getComplementaryColors(outfitBreakdown.topwear.color).map(color =>
              like(products.colors, `%${color}%`)
            )
          )
        ),
        limit: 2
      });
      recommendations.push(...complementaryItems);
    }

    if (outfitBreakdown.bottomwear) {
      // Find complementary tops and accessories
      const complementaryItems = await db.query.products.findMany({
        where: and(
          or(
            like(products.category, '%shirt%'),
            like(products.category, '%sweater%'),
            like(products.category, '%jacket%')
          ),
          or(
            ...styleCategories.map(category => like(products.tags, `%${category}%`)),
            ...getComplementaryColors(outfitBreakdown.bottomwear.color).map(color =>
              like(products.colors, `%${color}%`)
            )
          )
        ),
        limit: 2
      });
      recommendations.push(...complementaryItems);
    }

    // Find accessories that match the style
    const accessories = await db.query.products.findMany({
      where: and(
        like(products.category, '%accessory%'),
        or(...styleCategories.map(category => like(products.tags, `%${category}%`)))
      ),
      limit: 1
    });
    recommendations.push(...accessories);

    // If we found similar brands in the analysis, prioritize those
    const allBrands = [
      outfitBreakdown.topwear?.brand,
      outfitBreakdown.bottomwear?.brand,
      outfitBreakdown.footwear?.brand
    ].filter(Boolean);

    if (allBrands.length > 0) {
      const brandProducts = await db.query.products.findMany({
        where: and(
          or(...allBrands.map(brand => like(products.brand, `%${brand}%`))),
          or(...styleCategories.map(category => like(products.tags, `%${category}%`)))
        ),
        limit: 2
      });
      recommendations.unshift(...brandProducts);
    }

    return recommendations;
  } catch (error) {
    console.error("Error finding relevant products:", error);
    return [];
  }
}

function provideFallbackAnalysis(): StyleAnalysisResult {
  return {
    dominantColors: ["black", "white", "gray"],
    styleCategories: ["casual", "modern"],
    recommendations: [],
    styleDescription: "Unable to perform detailed analysis at this time.",
    outfitBreakdown: {
      topwear: {
        type: "unspecified",
        details: [],
        color: "unspecified",
        fit: "unspecified",
        style: "unspecified"
      },
      bottomwear: {
        type: "unspecified",
        details: [],
        color: "unspecified",
        fit: "unspecified",
        style: "unspecified"
      },
      footwear: {
        type: "unspecified",
        details: [],
        color: "unspecified",
        style: "unspecified"
      },
      accessories: []
    },
    stylingTips: [
      "Consider adding accessories to enhance the look",
      "Try layering pieces for added visual interest"
    ]
  };
}