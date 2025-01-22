import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { products, users, priceHistory, outfits } from "@db/schema";
import { eq, like, and, or } from "drizzle-orm";

function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1; 
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

// Helper function to handle fashion queries
async function handleFashionQuery(query: string) {
  const msg = query.toLowerCase();

  // Occasion-based recommendations
  if (msg.includes("dinner party") || msg.includes("formal event")) {
    const formalProducts = await db.query.products.findMany({
      where: (products, { or, like }) => or(
        like(products.tags, '%formal%'),
        like(products.tags, '%evening%')
      )
    });
    return {
      type: "occasion",
      message: "For a dinner party, I recommend elegant and sophisticated pieces that strike the perfect balance between formal and stylish.",
      suggestions: formalProducts.slice(0, 3)
    };
  }

  if (msg.includes("vacation") || msg.includes("beach")) {
    const vacationProducts = await db.query.products.findMany({
      where: (products, { or, like }) => or(
        like(products.tags, '%summer%'),
        like(products.tags, '%vacation%'),
        like(products.tags, '%beach%')
      )
    });
    return {
      type: "occasion",
      message: "For your vacation, I suggest versatile pieces that are both comfortable and stylish.",
      suggestions: vacationProducts.slice(0, 3)
    };
  }

  // Item-specific recommendations
  if (msg.includes("jacket") || msg.includes("coat")) {
    const outerwear = await db.query.products.findMany({
      where: (products, { or, like }) => or(
        like(products.category, '%jacket%'),
        like(products.category, '%coat%')
      )
    });
    return {
      type: "item",
      message: "Here are some stylish jacket options that match your request:",
      suggestions: outerwear.slice(0, 3)
    };
  }

  if (msg.includes("dress")) {
    const dresses = await db.query.products.findMany({
      where: (products, { like }) => like(products.category, '%dress%')
    });
    return {
      type: "item",
      message: "I've found some beautiful dresses that might interest you:",
      suggestions: dresses.slice(0, 3)
    };
  }

  // Style preferences
  if (msg.includes("casual") || msg.includes("everyday")) {
    const casualWear = await db.query.products.findMany({
      where: (products, { like }) => like(products.style, '%casual%')
    });
    return {
      type: "style",
      message: "For a casual, everyday look, consider these versatile pieces:",
      suggestions: casualWear.slice(0, 3)
    };
  }

  // Default response
  return {
    type: "general",
    message: "I'd love to help you find the perfect outfit! Are you looking for something specific or shopping for a particular occasion?",
    suggestions: []
  };
}

export function registerRoutes(app: Express): Server {
  // Products API
  app.get("/api/products", async (_req, res) => {
    const allProducts = await db.query.products.findMany();
    res.json(allProducts);
  });

  app.get("/api/products/:id", async (req, res) => {
    const product = await db.query.products.findFirst({
      where: eq(products.id, parseInt(req.params.id)),
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  // Price History API
  app.get("/api/products/:id/price-history", async (req, res) => {
    const history = await db.query.priceHistory.findMany({
      where: eq(priceHistory.productId, parseInt(req.params.id)),
      orderBy: (priceHistory, { asc }) => [asc(priceHistory.timestamp)],
    });
    res.json(history);
  });

  // Price Alerts API
  app.post("/api/price-alerts", async (req, res) => {
    try {
      const { productUrl, email, targetPrice } = req.body;

      if (!productUrl || !email || !targetPrice) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // TODO: Implement price alert creation in the database
      // For now, we'll just return a success response
      res.json({ message: "Price alert created successfully" });
    } catch (error) {
      console.error("Error creating price alert:", error);
      res.status(500).json({ message: "Error creating price alert" });
    }
  });

  // Enhanced Outfit Recommendations API
  app.get("/api/outfits", async (req, res) => {
    try {
      const { style, occasion, gender } = req.query;
      const currentSeason = getCurrentSeason();

      let whereConditions = [];

      // Always include season matching
      whereConditions.push(eq(outfits.season, currentSeason));

      if (style) {
        whereConditions.push(eq(outfits.style, style as string));
      }

      if (occasion) {
        whereConditions.push(eq(outfits.occasion, occasion as string));
      }

      if (gender) {
        whereConditions.push(eq(outfits.gender, gender as string));
      }

      const recommendations = await db.query.outfits.findMany({
        where: and(...whereConditions),
      });

      // Fetch associated products for each outfit
      const outfitsWithProducts = await Promise.all(
        recommendations.map(async (outfit) => {
          const productIds = outfit.items as number[];
          const outfitProducts = await db.query.products.findMany({
            where: (products, { inArray }) => inArray(products.id, productIds),
          });
          return { ...outfit, products: outfitProducts };
        })
      );

      res.json(outfitsWithProducts);
    } catch (error) {
      console.error("Error fetching outfit recommendations:", error);
      res.status(500).json({ message: "Error fetching outfit recommendations" });
    }
  });

  // User Style Preferences API
  app.post("/api/users/:id/style", async (req, res) => {
    const { preferences } = req.body;
    const user = await db.query.users.findFirst({
      where: eq(users.id, parseInt(req.params.id)),
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    await db.update(users).set({ preferences }).where(eq(users.id, user.id));
    res.json({ message: "Style preferences updated" });
  });

  // Enhanced Chat API
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      const response = await handleFashionQuery(message);

      let formattedResponse = response.message;
      if (response.suggestions.length > 0) {
        formattedResponse += "\n\nHere are some recommendations:";
        response.suggestions.forEach(product => {
          formattedResponse += `\n- ${product.name} by ${product.brand} ($${product.price}) - ${product.description}`;
        });
      }

      res.json({ 
        response: formattedResponse,
        suggestions: response.suggestions 
      });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}