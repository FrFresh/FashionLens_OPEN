import { db } from "./index.js";
import { products, outfits } from "./schema.js";

async function seed() {
  try {
    // Insert fashion products
    const insertedProducts = await db.insert(products).values([
      {
        name: "Classic Denim Jacket",
        brand: "Levi's",
        category: "outerwear",
        description: "Timeless blue denim jacket with brass buttons and traditional styling",
        price: "89.99",
        imageUrl: "https://images.unsplash.com/photo-1544642899-f0d6e5f6ed6f?w=600&q=80",
        sizes: JSON.stringify(["XS", "S", "M", "L", "XL"]),
        colors: JSON.stringify(["indigo blue", "light wash"]),
        gender: "unisex",
        season: "spring",
        tags: JSON.stringify(["casual", "everyday", "denim", "classic"]),
      },
      {
        name: "Summer Floral Dress",
        brand: "Zara",
        category: "dresses",
        description: "Light and airy floral print dress perfect for summer days",
        price: "79.99",
        imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80",
        sizes: JSON.stringify(["XS", "S", "M", "L"]),
        colors: JSON.stringify(["floral print", "blue"]),
        gender: "female",
        season: "summer",
        tags: JSON.stringify(["casual", "summer", "floral", "feminine"]),
      },
      {
        name: "Wool Blend Peacoat",
        brand: "Burberry",
        category: "outerwear",
        description: "Classic wool blend peacoat for sophisticated winter style",
        price: "299.99",
        imageUrl: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&q=80",
        sizes: JSON.stringify(["S", "M", "L", "XL"]),
        colors: JSON.stringify(["navy", "black", "camel"]),
        gender: "male",
        season: "winter",
        tags: JSON.stringify(["formal", "winter", "classic", "luxury"]),
      }
    ]).returning();

    console.log('Products inserted:', insertedProducts);

    // Insert outfit combinations using the actual product IDs
    await db.insert(outfits).values([
      {
        name: "Summer Casual Chic",
        description: "Perfect for a sunny day out or casual weekend brunch",
        style: "casual",
        occasion: "weekend",
        season: "summer",
        gender: "female",
        items: JSON.stringify([insertedProducts[1].id]), // Summer Floral Dress
        imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&q=80",
      },
      {
        name: "Winter Business Professional",
        description: "Sophisticated winter outfit for the office",
        style: "business",
        occasion: "work",
        season: "winter",
        gender: "male",
        items: JSON.stringify([insertedProducts[2].id]), // Peacoat
        imageUrl: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=800&q=80",
      },
      {
        name: "Spring Casual Cool",
        description: "Perfect for a casual spring day",
        style: "casual",
        occasion: "everyday",
        season: "spring",
        gender: "unisex",
        items: JSON.stringify([insertedProducts[0].id]), // Denim Jacket
        imageUrl: "https://images.unsplash.com/photo-1544642899-f0d6e5f6ed6f?w=800&q=80",
      }
    ]);

    console.log('Seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Run the seed function
seed().catch((error) => {
  console.error("Error seeding database:", error);
  process.exit(1);
});