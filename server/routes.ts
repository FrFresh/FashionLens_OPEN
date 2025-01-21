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
      // For now, just echo back a simple response
      const response = "I received your message: " + message;
      res.json({ response });
    } catch (error) {
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
