import OpenAI from "openai";
import { db } from "@db";
import { products } from "@db/schema";
import { like, or } from "drizzle-orm";
import * as fs from 'fs';
import * as path from 'path';
import { getFarfetchRecommendations, ProductRecommendation } from './farfetchApi';
import { getAsosRecommendations } from './asosApi';

/**
 * Extracts fashion-specific keywords from a detailed style assessment text using NLP-inspired techniques
 * @param text - The detailed style analysis text
 * @returns An array of 5-7 fashion-specific keywords or phrases for product searching
 */
export function extractStyleKeywords(text: string): string[] {
  try {
    if (!text || typeof text !== 'string') {
      console.error('Invalid text input for keyword extraction');
      return [];
    }
    
    console.log("Starting advanced fashion keyword extraction...");
    
    // Fashion-specific vocabulary - comprehensive lists for better matching
    const clothingItems = [
      // Upper body garments
      'shirt', 'blouse', 'top', 't-shirt', 'tee', 'tank top', 'crop top', 'camisole', 'tunic',
      'sweater', 'pullover', 'cardigan', 'hoodie', 'sweatshirt', 'turtleneck', 'vest', 'polo',
      
      // Outerwear
      'jacket', 'blazer', 'coat', 'parka', 'puffer', 'trench coat', 'peacoat', 'overcoat', 
      'windbreaker', 'bomber', 'denim jacket', 'leather jacket', 'poncho', 'cape',
      
      // Lower body garments
      'pants', 'trousers', 'jeans', 'chinos', 'leggings', 'joggers', 'shorts', 'skirt', 
      'mini skirt', 'midi skirt', 'maxi skirt', 'culottes', 'capri pants', 'slacks',
      
      // One-piece garments
      'dress', 'jumpsuit', 'romper', 'playsuit', 'overall', 'gown', 'sundress', 'shift dress',
      'bodycon dress', 'a-line dress', 'wrap dress', 'slip dress',
      
      // Formal wear
      'suit', 'tuxedo', 'evening gown', 'cocktail dress', 'formal wear',
      
      // Accessories
      'scarf', 'hat', 'cap', 'beanie', 'beret', 'gloves', 'belt', 'tie', 'bow tie', 'suspenders',
      'socks', 'stockings', 'tights', 'handbag', 'purse', 'clutch', 'tote', 'backpack', 'wallet',
      'watch', 'bracelet', 'necklace', 'earrings', 'ring', 'sunglasses', 'jewelry',
      
      // Footwear
      'shoes', 'boots', 'sneakers', 'loafers', 'flats', 'heels', 'pumps', 'sandals', 'mules', 
      'oxfords', 'brogues', 'slippers', 'espadrilles', 'stilettos'
    ];
    
    const fabricTypes = [
      'cotton', 'silk', 'linen', 'wool', 'cashmere', 'tweed', 'denim', 'leather', 'faux leather',
      'suede', 'velvet', 'satin', 'chiffon', 'knit', 'jersey', 'fleece', 'polyester', 
      'nylon', 'twill', 'corduroy', 'mesh', 'lace', 'flannel', 'chambray', 'mohair',
      'rayon', 'viscose', 'spandex', 'lycra', 'canvas', 'pleather', 'sequin', 'sherpa'
    ];
    
    const styleAdjectives = [
      // Fit & Cut
      'fitted', 'slim-fit', 'loose', 'oversized', 'tailored', 'structured', 'relaxed', 'tight',
      'boxy', 'cropped', 'high-waisted', 'low-rise', 'wide-leg', 'tapered', 'bootcut', 'flared',
      'straight-leg', 'bell-bottomed', 'skinny', 'baggy', 'slim', 'form-fitting',
      
      // Texture & Appearance
      'distressed', 'ripped', 'frayed', 'embellished', 'embroidered', 'patterned', 'textured',
      'quilted', 'pleated', 'wrinkled', 'destroyed', 'patched', 'faded', 'washed', 'acid-washed',
      'glossy', 'matte', 'shiny', 'iridescent', 'metallic',
      
      // Style & Design
      'vintage', 'classic', 'contemporary', 'modern', 'retro', 'traditional', 'avant-garde',
      'bohemian', 'boho', 'preppy', 'sporty', 'athleisure', 'minimalist', 'maximalist',
      'elegant', 'luxurious', 'casual', 'formal', 'dressy', 'chic', 'edgy', 'grunge', 'punk',
      'hip-hop', 'streetwear', 'urban', 'western', 'nautical', 'military', 'utility'
    ];
    
    const colors = [
      'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'gray', 'grey', 'black', 
      'white', 'navy', 'teal', 'olive', 'maroon', 'beige', 'ivory', 'burgundy', 'coral', 'mint', 
      'lavender', 'plum', 'turquoise', 'indigo', 'magenta', 'charcoal', 'khaki', 'mauve', 'ochre', 
      'jade', 'salmon', 'tan', 'crimson', 'golden', 'silver'
    ];
    
    // Fashion-specific patterns utilizing NLP-inspired techniques
    const patterns = [
      // Color + Clothing Item: "blue dress", "red sweater"
      new RegExp(`\\b(${colors.join('|')})\\s+(${clothingItems.join('|')})\\b`, 'gi'),
      
      // Style + Clothing Item: "fitted blazer", "distressed jeans"
      new RegExp(`\\b(${styleAdjectives.join('|')})\\s+(${clothingItems.join('|')})\\b`, 'gi'),
      
      // Fabric + Clothing Item: "leather jacket", "silk blouse"
      new RegExp(`\\b(${fabricTypes.join('|')})\\s+(${clothingItems.join('|')})\\b`, 'gi'),
      
      // Color + Style + Clothing: "loose-fitting red dress" (regex to match variations)
      new RegExp(`\\b(${styleAdjectives.join('|')})(?:[\\s-]+)(${colors.join('|')})\\s+(${clothingItems.join('|')})\\b`, 'gi'),
      
      // Color + Fabric + Clothing: "white cotton shirt" (regex to match variations)
      new RegExp(`\\b(${colors.join('|')})\\s+(${fabricTypes.join('|')})\\s+(${clothingItems.join('|')})\\b`, 'gi'),
      
      // Standalone clothing items (with potential modifiers/descriptors that might appear with them)
      new RegExp(`\\b(${clothingItems.join('|')})\\b`, 'gi')
    ];
    
    // Capture exactly matched fashion-specific phrases
    let fashionPhrases: string[] = [];
    
    // Apply patterns to extract fashion-specific phrases
    patterns.forEach(pattern => {
      const matches = text.match(pattern) || [];
      fashionPhrases = [...fashionPhrases, ...matches];
    });
    
    // Break text into sentences for advanced context-aware parsing
    const sentences = text.replace(/\n\n/g, '. ').split(/[.!?]+/).filter(Boolean);
    
    // Special pattern detector for noun phrases surrounding clothing items
    sentences.forEach(sentence => {
      const normalized = sentence.trim().toLowerCase();
      
      // Skip sentences that don't contain clothing terms
      if (!clothingItems.some(item => normalized.includes(item.toLowerCase()))) {
        return;
      }
      
      // Scan for noun phrases - groups of 2-4 words that contain at least one clothing item
      const words = normalized.split(/\s+/);
      
      for (let i = 0; i < words.length; i++) {
        // Try to find larger noun phrases - up to 4 words in length
        for (let span = Math.min(4, words.length - i); span >= 2; span--) {
          const phrase = words.slice(i, i + span).join(' ');
          
          // Check if this phrase contains a fashion element and doesn't contain generic terms
          const hasFashionTerm = 
            clothingItems.some(item => phrase.includes(item.toLowerCase())) ||
            (fabricTypes.some(fabric => phrase.includes(fabric.toLowerCase())) && 
             styleAdjectives.some(style => phrase.includes(style.toLowerCase())));
          
          // Skip generic phrases that don't have specific fashion relevance
          const isGenericPhrase = /\b(a|an|the|with|and|or|this|that|these|those|there|here|which|what|when)\b/g.test(phrase);
          
          if (hasFashionTerm && !isGenericPhrase && phrase.length > 3) {
            fashionPhrases.push(phrase);
            i += span - 1; // Skip ahead to avoid overlapping matches
            break;
          }
        }
      }
    });
    
    // Clean up and deduplicate the extracted phrases
    const cleanedPhrases = fashionPhrases
      .map(phrase => phrase.trim().toLowerCase())
      .filter(phrase => {
        // Filter out non-fashion phrases or those with common non-specific terms
        return !(
          // Exclude phrases containing common determiners, prepositions, or generic terms
          /\b(a|an|the|is|are|was|were|with|and|of|in|on|at|by|for|to)\b/g.test(phrase) && 
          // Unless they're part of a clearly fashion-related term that also includes a clothing item
          !clothingItems.some(item => phrase.includes(item.toLowerCase()))
        );
      })
      // Deduplicate
      .filter((phrase, index, self) => self.indexOf(phrase) === index)
      // Sort by length (prefer specific but concise terms)
      .sort((a, b) => {
        // Prioritize clothing items first, then by length for readability
        const aHasClothing = clothingItems.some(item => a.includes(item.toLowerCase()));
        const bHasClothing = clothingItems.some(item => b.includes(item.toLowerCase()));
        
        if (aHasClothing && !bHasClothing) return -1;
        if (!aHasClothing && bHasClothing) return 1;
        return a.length - b.length;
      });
    
    // Select the best 5-7 fashion-specific keywords
    const bestPhrases = cleanedPhrases.slice(0, 7);
    
    console.log(`Extracted ${bestPhrases.length} fashion-specific keywords from text`);
    
    // If we have fewer than desired, add standalone clothing items mentioned
    if (bestPhrases.length < 5) {
      const standaloneFashionItems = clothingItems
        .filter(item => text.toLowerCase().includes(item.toLowerCase()))
        .slice(0, 7 - bestPhrases.length);
      
      return [...bestPhrases, ...standaloneFashionItems];
    }
    
    return bestPhrases;
  } catch (error) {
    console.error('Error in extractStyleKeywords:', error);
    return [];
  }
}

// Define types for style analysis
interface StyleAnalysisResult {
  dominantColors: string[];
  styleCategories: string[];
  recommendations: any[];
  detailedAnalysis?: string; // Added to store the full text analysis
  styleKeywords?: string[]; // Added to store extracted style keywords for more precise matching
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

    // Extract more specific style keywords from the detailed analysis text
    console.log("Extracting precise style keywords from detailed analysis...");
    const styleKeywords = extractStyleKeywords(analysis);
    console.log("Extracted style keywords:", styleKeywords);
    
    // Get recommendations based on colors, style categories, gender, and extracted keywords
    const recommendations = await getRecommendations(dominantColors, styleCategories, detectedGender, styleKeywords);

    return {
      dominantColors,
      styleCategories,
      recommendations,
      // Add the full textual analysis and extracted keywords
      detailedAnalysis: analysis,
      styleKeywords
    };

  } catch (error: any) {
    console.error("Style analysis error:", error);
    throw new Error(error.message || "Failed to analyze style");
  }
}

/**
 * Helper function to count how many keywords match a product
 * @param product - The product to check
 * @param keywords - The list of keywords to match against
 * @returns The number of keywords that match the product
 */
function countKeywordMatches(product: ProductRecommendation, keywords: string[]): number {
  if (!keywords.length) return 0;
  
  let matches = 0;
  const productText = [
    product.name || '',
    product.description || '',
    ...(product.tags || [])
  ].join(' ').toLowerCase();
  
  // Count how many keywords are found in the product text
  keywords.forEach(keyword => {
    if (productText.includes(keyword.toLowerCase())) {
      matches++;
    }
  });
  
  return matches;
}

/**
 * Enhanced ProductRecommendation type that includes a relevance score
 */
interface EnhancedProductRecommendation extends ProductRecommendation {
  relevanceScore?: number;
  matchingTags?: string[];
}

async function getRecommendations(
  colors: string[], 
  categories: string[], 
  gender: string = "ambiguous",
  styleKeywords: string[] = []
): Promise<ProductRecommendation[]> {
  try {
    if (!colors.length && !categories.length && !styleKeywords.length) return [];

    console.log("Finding product recommendations with:");
    if (styleKeywords.length > 0) console.log(`- Style Keywords: ${styleKeywords.join(', ')}`);
    if (categories.length > 0) console.log(`- Style Categories: ${categories.join(', ')}`);
    if (colors.length > 0) console.log(`- Colors: ${colors.join(', ')}`);
    console.log(`- Gender: ${gender}`);

    // Array to hold all product recommendations
    let allRecommendations: ProductRecommendation[] = [];

    // 1. First fetch from Farfetch Apify dataset (up to 3 products)
    try {
      console.log("Attempting to fetch product recommendations from Farfetch Apify dataset");
      // Pass styleKeywords as additional filtering parameter
      const farfetchRecommendations = await getFarfetchRecommendations(colors, categories, gender, styleKeywords);
      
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
      // Pass styleKeywords as additional filtering parameter
      const asosRecommendations = await getAsosRecommendations(colors, categories, gender, styleKeywords);
      
      if (asosRecommendations.length > 0) {
        console.log(`Found ${asosRecommendations.length} recommendations from ASOS dataset`);
        allRecommendations = [...allRecommendations, ...asosRecommendations];
      } else {
        console.log("No recommendations found from ASOS dataset");
      }
    } catch (asosError) {
      console.error("Error with ASOS dataset:", asosError);
    }

    // If we got products from either API, sort them by relevance score and return top 6
    if (allRecommendations.length > 0) {
      // Log what we found to help with debugging
      console.log(`Got ${allRecommendations.length} total recommendations to sort by relevance`);
      console.log(`Search criteria: colors=${colors.join(',')} categories=${categories.join(',')} keywords=${styleKeywords.join(',')}`);
      
      // Recalculate relevance for each product to ensure freshness and consistency
      const recommendationsWithUpdatedScores = allRecommendations.map(product => {
        // Base relevance from the API source
        let baseRelevance = product.relevanceScore || 0;
        
        // Calculate direct keyword matches (higher priority)
        const keywordMatches = countKeywordMatches(product, styleKeywords);
        
        // Calculate category/style matches (secondary priority)
        const categoryMatches = categories.filter(category => {
          const productText = `${product.name} ${product.description} ${product.tags?.join(' ') || ''}`.toLowerCase();
          return productText.includes(category.toLowerCase());
        }).length;
        
        // Calculate color matches (tertiary priority)
        const colorMatches = colors.filter(color => {
          const productText = `${product.name} ${product.description} ${product.colors?.join(' ') || ''}`.toLowerCase();
          return productText.includes(color.toLowerCase());
        }).length;
        
        // Combine all scores with appropriate weights
        const combinedScore = (keywordMatches * 3) + (categoryMatches * 2) + colorMatches + baseRelevance;
        
        // Log the product with its scores for debugging
        if (combinedScore > 0) {
          console.log(`Product "${product.name}" scores: keyword=${keywordMatches}, category=${categoryMatches}, color=${colorMatches}, total=${combinedScore}`);
        }
        
        // Return product with updated relevance score
        return {
          ...product,
          relevanceScore: combinedScore,
          matchingTags: [
            ...(product.matchingTags || []),
            // Add explicit tags showing what matched
            ...styleKeywords.filter(kw => 
              `${product.name} ${product.description}`.toLowerCase().includes(kw.toLowerCase())
            ).map(kw => `keyword:${kw}`)
          ]
        };
      });
      
      // Sort by the updated relevance scores (highest first)
      const sortedRecommendations = recommendationsWithUpdatedScores.sort((a, b) => 
        (b.relevanceScore || 0) - (a.relevanceScore || 0)
      );
      
      console.log(`Returning ${Math.min(sortedRecommendations.length, 6)} total API product recommendations (sorted by relevance)`);
      
      // Log the top products and their scores
      sortedRecommendations.slice(0, 3).forEach((product, index) => {
        console.log(`Top #${index+1}: "${product.name}" (score: ${product.relevanceScore})`);
      });
      
      return sortedRecommendations.slice(0, 6);
    }

    // 3. If no API recommendations, fallback to local database
    console.log("No API recommendations found, searching local database");
    
    // Create conditions for colors, categories, and keywords
    const colorConditions = colors.map(color => like(products.colors, `%${color}%`));
    const categoryConditions = categories.flatMap(category => {
      const words = category.split(/\s+/);
      return words.map(word => like(products.tags, `%${word}%`));
    });
    
    // Add keyword-based conditions for more precise matching
    const keywordConditions = styleKeywords.flatMap(keyword => [
      like(products.name, `%${keyword}%`),
      like(products.description, `%${keyword}%`),
      like(products.tags, `%${keyword}%`)
    ]);

    // Combine all conditions
    const allConditions = [...colorConditions, ...categoryConditions, ...keywordConditions];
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
    
    // Calculate relevance scores for each database product using same logic as API products
    const enhancedDatabaseProducts = matchingProducts.map(product => {
      // Calculate direct keyword matches (higher priority)
      const keywordMatches = styleKeywords.filter(keyword => {
        const productText = `${product.name} ${product.description || ''} ${product.tags || ''}`.toLowerCase();
        return productText.includes(keyword.toLowerCase());
      }).length;
      
      // Calculate category/style matches (secondary priority)
      const categoryMatches = categories.filter(category => {
        const productText = `${product.name} ${product.description || ''} ${product.tags || ''}`.toLowerCase();
        return productText.includes(category.toLowerCase());
      }).length;
      
      // Calculate color matches (tertiary priority)
      const colorMatches = colors.filter(color => {
        const productText = `${product.name} ${product.description || ''} ${product.colors || ''}`.toLowerCase();
        return productText.includes(color.toLowerCase());
      }).length;
      
      // Combine all scores with appropriate weights
      const combinedScore = (keywordMatches * 3) + (categoryMatches * 2) + colorMatches;
      
      // Log the product with its scores for debugging
      if (combinedScore > 0) {
        console.log(`DB Product "${product.name}" scores: keyword=${keywordMatches}, category=${categoryMatches}, color=${colorMatches}, total=${combinedScore}`);
      }
      
      // Identify which specific keywords matched
      const matchedKeywords = styleKeywords.filter(keyword => {
        const productText = `${product.name} ${product.description || ''}`.toLowerCase();
        return productText.includes(keyword.toLowerCase());
      });
      
      // Create array for matching tags with type safety
      const matchingCategories: string[] = [];
      
      // Safely check if product.tags contains any matching categories
      if (product.tags) {
        const productTags = typeof product.tags === 'string' 
          ? [product.tags] 
          : (Array.isArray(product.tags) ? product.tags : []);
          
        // Find categories that match the product tags
        for (const category of categories) {
          if (productTags.some(tag => tag === category)) {
            matchingCategories.push(category);
          }
        }
      }
      
      // Create matching keyword tags
      const keywordTags = matchedKeywords.map(kw => `keyword:${kw}`);
      
      return {
        ...product,
        relevanceScore: combinedScore,
        matchingTags: [...matchingCategories, ...keywordTags]
      };
    });
    
    // Sort by relevance score (highest first)
    const sortedDbProducts = enhancedDatabaseProducts
      .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
    
    // Log the top DB products
    sortedDbProducts.slice(0, 3).forEach((product, index) => {
      console.log(`Top DB #${index+1}: "${product.name}" (score: ${product.relevanceScore})`);
    });
    
    // Map to the standard product recommendation format
    return sortedDbProducts.map(product => ({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      imageUrl: product.imageUrl,
      description: product.description || "No description available",
      tags: product.matchingTags || categories,
      colors: colors,
      // Include relevance data for consistent handling
      relevanceScore: product.relevanceScore || 0,
      matchingTags: product.matchingTags || []
    }));

  } catch (error) {
    console.error("Error getting recommendations:", error);
    return [];
  }
}