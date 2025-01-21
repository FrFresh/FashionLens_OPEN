import type { Express } from "express";
import { createServer, type Server } from "http";
import { db } from "@db";
import { products, users, priceHistory } from "@db/schema";
import { eq } from "drizzle-orm";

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
    });
    res.json(history);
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

  // Chat API
  app.post("/api/chat", async (req, res) => {
    try {
      const { message } = req.body;
      
      // Fashion assistant logic
      let response = "";
      const msg = message.toLowerCase();
      
      if (msg.includes("jacket") || msg.includes("coat")) {
        response = "I can help you find a jacket! What style are you looking for? We have denim jackets, leather jackets, and bomber jackets in various sizes and colors.";
      } else if (msg.includes("pants") || msg.includes("jeans")) {
        response = "We have a great selection of pants! Are you looking for casual jeans, dress pants, or something specific?";
      } else if (msg.includes("shoes")) {
        response = "What type of shoes are you interested in? We have sneakers, dress shoes, boots and more!";
      } else {
        response = "I'd be happy to help you find what you're looking for! Could you tell me more about the specific style or item you're interested in?";
      }
      
      res.json({ response });
    } catch (error) {
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
