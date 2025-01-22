import { db } from "./index";
import { products, outfits } from "./schema";

async function seed() {
  // Insert fashion products
  await db.insert(products).values([
    {
      name: "Classic Denim Jacket",
      brand: "Levi's",
      category: "outerwear",
      description: "Timeless blue denim jacket with brass buttons and traditional styling",
      price: "89.99",
      imageUrl: "https://placehold.co/400x600/png",
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["indigo blue", "light wash"],
      tags: ["casual", "everyday", "denim", "classic"],
    },
    {
      name: "Premium Leather Bomber",
      brand: "AllSaints",
      category: "outerwear",
      description: "Luxurious leather bomber jacket with ribbed cuffs and collar",
      price: "299.99",
      imageUrl: "https://placehold.co/400x600/png",
      sizes: ["S", "M", "L", "XL"],
      colors: ["black", "brown"],
      tags: ["luxury", "leather", "statement", "evening"],
    },
    {
      name: "Slim Fit Chinos",
      brand: "Bonobos",
      category: "pants",
      description: "Comfortable stretch cotton chinos in a modern slim fit",
      price: "89.99",
      imageUrl: "https://placehold.co/400x600/png",
      sizes: ["28x30", "30x30", "32x30", "34x30", "36x30"],
      colors: ["khaki", "navy", "olive"],
      tags: ["casual", "workwear", "essentials"],
    },
    {
      name: "Oxford Button-Down Shirt",
      brand: "Brooks Brothers",
      category: "shirts",
      description: "Classic Oxford cloth button-down shirt in a slim fit",
      price: "79.99",
      imageUrl: "https://placehold.co/400x600/png",
      sizes: ["S", "M", "L", "XL"],
      colors: ["white", "light blue", "pink"],
      tags: ["formal", "business", "classic"],
    }
  ]);

  // Insert outfit combinations
  await db.insert(outfits).values([
    {
      name: "Smart Casual Office Look",
      description: "Perfect for a modern office environment or business casual meeting",
      style: "business casual",
      occasion: "work",
      season: "all season",
      items: [2, 3, 4], // References to product IDs
      imageUrl: "https://placehold.co/800x600/png",
    },
    {
      name: "Weekend Casual",
      description: "Relaxed yet put-together look for weekend activities",
      style: "casual",
      occasion: "weekend",
      season: "spring",
      items: [1, 3], // References to product IDs
      imageUrl: "https://placehold.co/800x600/png",
    }
  ]);
}

// Run the seed function
seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});