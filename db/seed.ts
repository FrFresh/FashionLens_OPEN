import { db } from "./index.js";
import { products, outfits } from "./schema.js";

async function seed() {
  try {
    // Insert fashion products with detailed style tags
    await db.insert(products).values([
      {
        name: "Classic White T-Shirt",
        brand: "Uniqlo",
        category: "tops",
        description: "Essential cotton crew neck t-shirt",
        price: "19.90",
        imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
        sizes: JSON.stringify(["S", "M", "L", "XL"]),
        colors: JSON.stringify(["white", "black", "navy"]),
        gender: "unisex",
        season: "all",
        tags: JSON.stringify([
          "casual", "basic", "minimal", "essentials", 
          "layering", "streetwear", "everyday", "clean-cut"
        ]),
      },
      {
        name: "Slim Fit Dark Jeans",
        brand: "Levi's",
        category: "bottoms",
        description: "Classic dark wash slim fit jeans",
        price: "98.00",
        imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d",
        sizes: JSON.stringify(["30x32", "32x32", "34x32", "36x32"]),
        colors: JSON.stringify(["dark blue", "indigo", "black"]),
        gender: "unisex",
        season: "all",
        tags: JSON.stringify([
          "casual", "classic", "denim", "slim-fit",
          "versatile", "modern", "streetwear", "clean-cut"
        ]),
      },
      {
        name: "Premium Wool Sweater",
        brand: "COS",
        category: "tops",
        description: "Minimalist wool blend crewneck sweater",
        price: "89.00",
        imageUrl: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2",
        sizes: JSON.stringify(["S", "M", "L", "XL"]),
        colors: JSON.stringify(["black", "navy", "gray", "camel"]),
        gender: "unisex",
        season: "fall/winter",
        tags: JSON.stringify([
          "minimal", "modern", "sophisticated", "clean-cut",
          "business-casual", "quality", "versatile", "premium"
        ]),
      },
      {
        name: "Tailored Wool Blend Trousers",
        brand: "Arket",
        category: "bottoms",
        description: "Modern fit wool blend dress pants",
        price: "119.00",
        imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35",
        sizes: JSON.stringify(["30x32", "32x32", "34x32", "36x32"]),
        colors: JSON.stringify(["black", "navy", "gray", "khaki"]),
        gender: "unisex",
        season: "all",
        tags: JSON.stringify([
          "formal", "business", "modern", "tailored",
          "sophisticated", "clean-cut", "premium", "versatile"
        ]),
      },
      {
        name: "Minimalist Leather Sneakers",
        brand: "Common Projects",
        category: "footwear",
        description: "Premium leather low-top sneakers",
        price: "399.00",
        imageUrl: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77",
        sizes: JSON.stringify(["7", "8", "9", "10", "11", "12"]),
        colors: JSON.stringify(["white", "black", "gray"]),
        gender: "unisex",
        season: "all",
        tags: JSON.stringify([
          "minimal", "premium", "modern", "clean-cut",
          "versatile", "sophisticated", "quality", "luxe"
        ]),
      }
    ]);

    console.log('Products seeded successfully');

    // Insert outfit recommendations
    await db.insert(outfits).values([
      {
        name: "Casual Weekend Look",
        description: "Perfect for a relaxed weekend outing or casual meet-ups with friends",
        style: "casual",
        occasion: "weekend",
        season: "spring",
        gender: "unisex",
        items: JSON.stringify([
          {
            id: 1,
            name: "Classic White T-Shirt",
            brand: "Uniqlo",
            price: "19.90",
            imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"
          },
          {
            id: 2,
            name: "Slim Fit Dark Jeans",
            brand: "Levi's",
            price: "98.00",
            imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d"
          },
          {
            id: 5,
            name: "Minimalist Leather Sneakers",
            brand: "Common Projects",
            price: "399.00",
            imageUrl: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77"
          }
        ]),
        imageUrl: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f"
      },
      {
        name: "Business Casual Ensemble",
        description: "Sophisticated yet comfortable outfit perfect for the modern workplace",
        style: "business-casual",
        occasion: "work",
        season: "fall",
        gender: "unisex",
        items: JSON.stringify([
          {
            id: 3,
            name: "Premium Wool Sweater",
            brand: "COS",
            price: "89.00",
            imageUrl: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2"
          },
          {
            id: 4,
            name: "Tailored Wool Blend Trousers",
            brand: "Arket",
            price: "119.00",
            imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35"
          },
          {
            id: 5,
            name: "Minimalist Leather Sneakers",
            brand: "Common Projects",
            price: "399.00",
            imageUrl: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77"
          }
        ]),
        imageUrl: "https://images.unsplash.com/photo-1639747280929-e84ef392c69a"
      }
    ]);

    console.log('Outfits seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Run the seed file
seed().catch(console.error);