import { pgTable, text, serial, integer, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").unique().notNull(),
  password: text("password").notNull(),
  preferences: jsonb("preferences"),
  measurements: jsonb("measurements"),
  gender: text("gender"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  price: decimal("price").notNull(),
  imageUrl: text("image_url").notNull(),
  productUrl: text("product_url"), // URL to the product page on retailer website
  backupImageUrl: text("backup_image_url"), // Single backup image URL
  backupImageUrls: jsonb("backup_image_urls"), // Array of backup image URLs
  source: text("source"), // Source platform (SSENSE, Zalando, etc.)
  sizes: jsonb("sizes").notNull(),
  colors: jsonb("colors").notNull(),
  gender: text("gender").notNull(),
  season: text("season").notNull(),
  tags: jsonb("tags"),
  relevanceScore: integer("relevance_score"), // Matching score for recommendations
  matchingTags: jsonb("matching_tags"), // Tags that matched search criteria
  createdAt: timestamp("created_at").defaultNow(),
});

export const priceHistory = pgTable("price_history", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").references(() => products.id),
  price: decimal("price").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const outfits = pgTable("outfits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  style: text("style").notNull(),
  occasion: text("occasion"),
  season: text("season").notNull(),
  gender: text("gender").notNull(),
  items: jsonb("items").notNull(), // Array of product IDs
  imageUrl: text("image_url").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userStyles = pgTable("user_styles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  preferences: jsonb("preferences").notNull(),
  favoriteColors: jsonb("favorite_colors"),
  avoidedStyles: jsonb("avoided_styles"),
  occasions: jsonb("occasions"),
});

// Schema types for TypeScript
export type InsertUser = typeof users.$inferInsert;
export type SelectUser = typeof users.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;
export type SelectProduct = typeof products.$inferSelect;
export type InsertOutfit = typeof outfits.$inferInsert;
export type SelectOutfit = typeof outfits.$inferSelect;