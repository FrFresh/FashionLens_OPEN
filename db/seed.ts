import { db } from "./index.js";
import { products } from "./schema.js";

async function seed() {
  try {
    // Clear existing products
    // await db.delete(products);

    // Insert fashion products with detailed attributes
    await db.insert(products).values([
      {
        name: "Premium Cotton Crewneck T-Shirt",
        brand: "Everlane",
        category: "tops",
        description: "Minimalist essential crew neck t-shirt in premium cotton with perfect fit",
        price: "35.00",
        imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
        sizes: JSON.stringify(["XS", "S", "M", "L", "XL"]),
        colors: JSON.stringify(["white", "black", "navy", "gray"]),
        gender: "unisex",
        season: "all",
        tags: JSON.stringify(["casual", "basic", "minimal", "cotton", "everyday", "fitted"]),
      },
      {
        name: "Slim Fit Chino Pants",
        brand: "Uniqlo",
        category: "bottoms",
        description: "Modern slim-fit chinos with stretch comfort",
        price: "49.99",
        imageUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
        sizes: JSON.stringify(["28x30", "30x30", "32x30", "34x30", "36x30"]),
        colors: JSON.stringify(["khaki", "navy", "olive", "black"]),
        gender: "male",
        season: "all",
        tags: JSON.stringify(["casual", "workwear", "cotton", "slim-fit", "versatile"]),
      },
      {
        name: "Classic Oxford Button-Down Shirt",
        brand: "Brooks Brothers",
        category: "tops",
        description: "Timeless oxford cloth button-down shirt in regular fit",
        price: "89.99",
        imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
        sizes: JSON.stringify(["S", "M", "L", "XL"]),
        colors: JSON.stringify(["white", "light blue", "pink"]),
        gender: "male",
        season: "all",
        tags: JSON.stringify(["business casual", "classic", "oxford cloth", "formal", "regular-fit"]),
      },
      {
        name: "Modern Fit Blazer",
        brand: "J.Crew",
        category: "outerwear",
        description: "Versatile wool-blend blazer in modern cut",
        price: "198.00",
        imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600",
        sizes: JSON.stringify(["36R", "38R", "40R", "42R", "44R"]),
        colors: JSON.stringify(["navy", "charcoal", "black"]),
        gender: "male",
        season: "all",
        tags: JSON.stringify(["business", "smart casual", "wool blend", "modern-fit", "versatile"]),
      },
      {
        name: "Minimalist Leather Sneakers",
        brand: "Common Projects",
        category: "footwear",
        description: "Premium leather low-top sneakers with clean design",
        price: "399.99",
        imageUrl: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600",
        sizes: JSON.stringify(["7", "8", "9", "10", "11", "12"]),
        colors: JSON.stringify(["white", "black", "gray"]),
        gender: "unisex",
        season: "all",
        tags: JSON.stringify(["minimal", "casual", "leather", "premium", "versatile"]),
      },
      {
        name: "Slim Fit Dark Wash Jeans",
        brand: "APC",
        category: "bottoms",
        description: "Raw denim jeans with perfect slim fit",
        price: "235.00",
        imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600",
        sizes: JSON.stringify(["28x32", "30x32", "32x32", "34x32", "36x32"]),
        colors: JSON.stringify(["indigo", "dark blue"]),
        gender: "male",
        season: "all",
        tags: JSON.stringify(["denim", "casual", "slim-fit", "premium", "raw denim"]),
      },
      {
        name: "Cashmere Crew Neck Sweater",
        brand: "Theory",
        category: "tops",
        description: "Luxurious cashmere sweater in classic fit",
        price: "295.00",
        imageUrl: "https://images.unsplash.com/photo-1577900232427-18219b9166a0?w=600",
        sizes: JSON.stringify(["XS", "S", "M", "L", "XL"]),
        colors: JSON.stringify(["gray", "navy", "black", "camel"]),
        gender: "male",
        season: "fall/winter",
        tags: JSON.stringify(["luxury", "cashmere", "knitwear", "classic", "premium"]),
      },
      {
        name: "Chelsea Boots",
        brand: "Saint Laurent",
        category: "footwear",
        description: "Classic leather chelsea boots with elastic sides",
        price: "895.00",
        imageUrl: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600",
        sizes: JSON.stringify(["7", "8", "9", "10", "11", "12"]),
        colors: JSON.stringify(["black", "brown"]),
        gender: "male",
        season: "all",
        tags: JSON.stringify(["boots", "leather", "luxury", "classic", "versatile"]),
      }
    ]);

    console.log('Products seeded successfully');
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