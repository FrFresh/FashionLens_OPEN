import OpenAI from "openai";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or } from "drizzle-orm";
import * as fs from 'fs';
import * as path from 'path';
import { getFarfetchRecommendations, ProductRecommendation } from './farfetchApi';
import { getAsosRecommendations } from './asosApi';

// Define types for style analysis
interface StyleAnalysisResult {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
  detailedAnalysis?: string; // Added to store the full text analysis
}

interface StyleAnalysisFormatted {
  colorPalette: string[];
  fit: string;
  aesthetic: string;
  gender: string; // "male", "female", or "ambiguous"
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
      aesthetic: "Error analyzing image",
      gender: "ambiguous"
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
          5. Gender-specific elements that indicate whether the outfit is designed for males, females, or is gender-neutral/ambiguous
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
4. The gender the outfit appears designed for ("male", "female", or "ambiguous" - if it's gender-neutral or unclear)

Return ONLY a JSON object with this exact structure:
{
  "colorPalette": ["color1", "color2", "color3"],
  "fit": "description of the fit",
  "aesthetic": "overall style aesthetic",
  "gender": "male|female|ambiguous"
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
      aesthetic: parsedAnalysis.aesthetic || "unknown",
      gender: parsedAnalysis.gender || "ambiguous"
    };

  } catch (error: any) {
    console.error("Style analysis error:", error);
    return {
      colorPalette: [],
      fit: "Error analyzing fit",
      aesthetic: "Error analyzing aesthetic",
      gender: "ambiguous" // Default to ambiguous on error
    };
  }
}

export async function analyzeStyle(imagePath: string): Promise<StyleAnalysisResult> {
  try {
    const imageBuffer = fs.readFileSync(imagePath);

    // First, get formatted analysis to extract gender
    const formattedAnalysis = await analyzeStyleFormatted(imagePath);
    const detectedGender = formattedAnalysis.gender || 'ambiguous';
    
    console.log(`Using ${isOpenAI ? 'OpenAI GPT-4 Vision' : 'xAI Grok vision'} for detailed style analysis (detected gender: ${detectedGender})`);
    
    const response = await openaiClient.chat.completions.create({
      model: visionModel,
      messages: [
        {
          role: "system",
          content: `You are a senior fashion buyer and stylist with 15+ years of experience at luxury retailers. 
          You have an exceptional eye for detail and can articulate style nuances with precision and elegance.
          Your analysis should be sophisticated, insightful, and convey expertise in fashion terminology.
          Write as if you're providing a professional consultation to a high-end client.`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this outfit and provide a detailed style assessment in elegant, professional prose.
              
Structure your response in four distinct paragraphs (no headings, bullet points, or markdown):

1. COLOR PALETTE: Describe the dominant colors, their interplay, seasonal qualities, and how they complement each other. Mention undertones, contrast levels, and color theory principles at work.

2. CLOTHING COMPOSITION: Detail the specific garments, their cuts, distinctive features, fabric textures, and any notable design elements. Identify signature details that elevate the look.

3. FIT AND SILHOUETTE: Analyze how the pieces drape and shape the figure, the proportions created, the overall silhouette, and whether the fit is tailored, relaxed, oversized, etc.

4. STYLE DIRECTION: Categorize the overall aesthetic within established fashion vocabularies (e.g., minimalist, bohemian luxe, elevated casual, etc.). Reference relevant style movements or designer influences without naming specific brands.

IMPORTANT: Your response should be in plain text paragraphs only - no headings, bullet points, or structural elements. Write in sophisticated prose as a fashion expert would speak to a client.`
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
      max_tokens: isOpenAI ? 1500 : 800
    });

    const analysis = response.choices[0].message.content;
    if (!analysis) {
      throw new Error("Failed to analyze image");
    }

    console.log("Raw AI response:", analysis);

    // Extract color information from the first paragraph
    let dominantColors: string[] = [];
    let styleCategories: string[] = [];

    try {
      // Extract color names from the first paragraph using common color names
      const colorNames = [
        'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown', 'gray', 'grey', 'black', 'white',
        'navy', 'teal', 'olive', 'maroon', 'beige', 'ivory', 'burgundy', 'coral', 'mint', 'lavender', 'plum',
        'turquoise', 'indigo', 'magenta', 'charcoal', 'khaki', 'mauve', 'ochre', 'jade', 'salmon', 'tan', 'crimson'
      ];
      
      // Extract all color names from the analysis
      const colorRegex = new RegExp(`\\b(${colorNames.join('|')})\\b`, 'gi');
      const colorMatches = analysis.match(colorRegex);
      
      if (colorMatches) {
        // Get unique colors and take up to 4 - using Array.filter for uniqueness
        const lowerCaseColors = colorMatches.map(c => c.toLowerCase());
        dominantColors = lowerCaseColors.filter((color, index) => 
          lowerCaseColors.indexOf(color) === index
        ).slice(0, 4);
      }
      
      // Extract style categories from the last paragraph
      const styleTerms = [
        'minimalist', 'casual', 'formal', 'bohemian', 'streetwear', 'preppy', 'vintage',
        'classic', 'edgy', 'sporty', 'chic', 'elegant', 'urban', 'romantic', 'avant-garde',
        'athleisure', 'business', 'retro', 'grunge', 'punk', 'hipster', 'sophisticated',
        'eclectic', 'boho', 'luxe', 'glam', 'workwear', 'contemporary', 'traditional'
      ];
      
      const styleRegex = new RegExp(`\\b(${styleTerms.join('|')})\\b`, 'gi');
      const styleMatches = analysis.match(styleRegex);
      
      if (styleMatches) {
        // Get unique style terms and take up to 3 - using Array.filter for uniqueness
        const lowerCaseStyles = styleMatches.map(s => s.toLowerCase());
        styleCategories = lowerCaseStyles.filter((style, index) => 
          lowerCaseStyles.indexOf(style) === index
        ).slice(0, 3);
      }
    } catch (parseError) {
      console.error("Error extracting style information:", parseError);
      console.log("Raw AI response:", analysis);
    }

    // If we couldn't extract specific colors or styles, use fallbacks based on the analysis text
    if (dominantColors.length === 0) {
      dominantColors = ['neutral']; // Fallback if no colors detected
    }

    if (styleCategories.length === 0) {
      styleCategories = ['contemporary']; // Fallback if no style categories detected
    }

    // Extract more specific style tags from the detailed analysis using OpenAI
    let enhancedStyleTags = [...styleCategories]; // Start with our basic style terms
    
    try {
      console.log("Extracting enhanced style tags from detailed analysis...");
      
      // Use OpenAI to extract more descriptive style tags from the detailed analysis
      const tagExtractionResponse = await openaiClient.chat.completions.create({
        model: visionModel,
        messages: [
          {
            role: "system",
            content: `You are a fashion expert who can identify specific style tags, aesthetics, and vibes from written style assessments.
            Extract specific descriptive tags that would be valuable for product recommendation matching.`
          },
          {
            role: "user",
            content: `Based on this style assessment, identify 2-4 specific style tags, aesthetics, or "vibes" that would help match products that align with this outfit's essence.
            Focus on both the overall style direction and specific garment characteristics.
            Return ONLY a JSON object with this format: { "tags": ["tag1", "tag2", "tag3"] }
            
            Style Assessment:
            ${analysis}`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 200
      });
      
      const extractedTagsJson = tagExtractionResponse.choices[0].message.content;
      if (extractedTagsJson) {
        const parsed = JSON.parse(extractedTagsJson);
        if (parsed.tags && Array.isArray(parsed.tags) && parsed.tags.length > 0) {
          const newTags = parsed.tags.map((tag: string) => tag.toLowerCase());
          console.log("Extracted additional style tags:", newTags);
          
          // Add the new tags to our style categories
          enhancedStyleTags = [...styleCategories, ...newTags];
          
          // Ensure unique tags only (remove duplicates)
          const uniqueTags: string[] = [];
          enhancedStyleTags.forEach(tag => {
            if (!uniqueTags.includes(tag)) {
              uniqueTags.push(tag);
            }
          });
          enhancedStyleTags = uniqueTags;
          console.log("Enhanced style categories for recommendations:", enhancedStyleTags);
        }
      }
    } catch (tagExtractionError) {
      console.error("Error extracting enhanced style tags:", tagExtractionError);
      // Continue with original style categories if there's an error
    }
    
    // Get recommendations based on colors, enhanced style categories, and gender
    const recommendations = await getRecommendations(dominantColors, enhancedStyleTags, detectedGender);

    return {
      dominantColors,
      styleCategories,
      recommendations,
      // Add the full textual analysis
      detailedAnalysis: analysis
    };

  } catch (error: any) {
    console.error("Style analysis error:", error);
    throw new Error(error.message || "Failed to analyze style");
  }
}

async function getRecommendations(
  colors: string[], 
  categories: string[], 
  gender: string = "ambiguous"
): Promise<ProductRecommendation[]> {
  try {
    if (!colors.length && !categories.length) return [];

    // Array to hold all product recommendations
    let allRecommendations: ProductRecommendation[] = [];

    // 1. First fetch from Farfetch Apify dataset (up to 3 products)
    try {
      console.log("Attempting to fetch product recommendations from Farfetch Apify dataset");
      const farfetchRecommendations = await getFarfetchRecommendations(colors, categories, gender);
      
      if (farfetchRecommendations.length > 0) {
        console.log(`Found ${farfetchRecommendations.length} recommendations from Farfetch dataset`);
        allRecommendations = [...allRecommendations, ...farfetchRecommendations];
      } else {
        console.log("No recommendations found from Farfetch dataset");
      }
    } catch (farfetchError) {
      console.error("Error with Farfetch dataset:", farfetchError);
    }

    // 2. Then fetch from ASOS Apify dataset (up to 3 products)
    try {
      console.log("Attempting to fetch product recommendations from ASOS Apify dataset");
      const asosRecommendations = await getAsosRecommendations(colors, categories, gender);
      
      if (asosRecommendations.length > 0) {
        console.log(`Found ${asosRecommendations.length} recommendations from ASOS dataset`);
        allRecommendations = [...allRecommendations, ...asosRecommendations];
      } else {
        console.log("No recommendations found from ASOS dataset");
      }
    } catch (asosError) {
      console.error("Error with ASOS dataset:", asosError);
    }

    // If we got products from either API, return them (up to 6 total)
    if (allRecommendations.length > 0) {
      console.log(`Returning ${allRecommendations.length} total API product recommendations`);
      return allRecommendations.slice(0, 6);
    }

    // 3. If no API recommendations, fallback to local database
    console.log("No API recommendations found, searching local database");
    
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
      .limit(6);

    // Format the recommendations
    console.log(`Found ${matchingProducts.length} matching products in local database`);
    
    if (!Array.isArray(matchingProducts)) {
      console.error("Expected array of products, got:", typeof matchingProducts);
      return [];
    }

    return matchingProducts.map(product => ({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      imageUrl: product.imageUrl,
      description: product.description || "No description available",
      tags: categories,
      colors: colors
    }));

  } catch (error) {
    console.error("Error getting recommendations:", error);
    return [];
  }
}