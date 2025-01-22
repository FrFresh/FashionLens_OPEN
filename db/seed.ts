import { db } from "./index.js";
import { products, outfits } from "./schema.js";

async function seed() {
  try {
    // Insert fashion products
    const insertedProducts = await db.insert(products).values([
      {
        name: "Classic Leather Motorcycle Jacket",
        brand: "Schott NYC",
        category: "outerwear",
        description: "Timeless black leather motorcycle jacket with asymmetrical zipper and quilted shoulders",
        price: "899.99",
        imageUrl: "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=600&q=80",
        sizes: JSON.stringify(["S", "M", "L", "XL"]),
        colors: JSON.stringify(["black", "brown"]),
        gender: "male",
        season: "all",
        tags: JSON.stringify(["leather", "motorcycle", "jacket", "casual", "edgy"]),
      },
      {
        name: "Slim Fit Evening Suit",
        brand: "Hugo Boss",
        category: "formal",
        description: "Classic black wool blend suit perfect for formal occasions",
        price: "799.99",
        imageUrl: "https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=600&q=80",
        sizes: JSON.stringify(["38R", "40R", "42R", "44R"]),
        colors: JSON.stringify(["black", "navy"]),
        gender: "male",
        season: "all",
        tags: JSON.stringify(["formal", "suit", "evening", "business", "wedding"]),
      },
      {
        name: "Resort Linen Shirt",
        brand: "Tommy Bahama",
        category: "tops",
        description: "Breathable linen shirt perfect for beach vacations",
        price: "89.99",
        imageUrl: "https://images.unsplash.com/photo-1517191297489-48c463380e8f?w=600&q=80",
        sizes: JSON.stringify(["S", "M", "L", "XL"]),
        colors: JSON.stringify(["white", "beige", "light blue"]),
        gender: "male",
        season: "summer",
        tags: JSON.stringify(["casual", "vacation", "beach", "resort", "summer"]),
      }
    ]).returning();

    console.log('Products inserted:', insertedProducts);

    // Insert outfit combinations
    await db.insert(outfits).values([
      {
        name: "Evening Formal Attire",
        description: "Perfect ensemble for formal dinner parties and evening events",
        style: "formal",
        occasion: "dinner party",
        season: "all",
        gender: "male",
        items: JSON.stringify([insertedProducts[1].id]), // Suit
        imageUrl: "https://images.unsplash.com/photo-1594938291221-94f18cbb5660?w=800&q=80",
      },
      {
        name: "Vacation Ready Look",
        description: "Casual and comfortable outfit for beach vacations",
        style: "casual",
        occasion: "vacation",
        season: "summer",
        gender: "male",
        items: JSON.stringify([insertedProducts[2].id]), // Linen Shirt
        imageUrl: "https://images.unsplash.com/photo-1517191297489-48c463380e8f?w=800&q=80",
      },
      {
        name: "Urban Edge Style",
        description: "Edgy urban look perfect for city nights",
        style: "casual",
        occasion: "evening",
        season: "all",
        gender: "male",
        items: JSON.stringify([insertedProducts[0].id]), // Leather Jacket
        imageUrl: "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=800&q=80",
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