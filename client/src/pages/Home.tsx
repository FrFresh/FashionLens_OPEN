import React, { useState, useEffect } from 'react';
import ProductRecommendations from '../components/ProductRecommendations';
import { filterProducts, displayFilteredProducts, Product } from '../utils/productFilters';

export default function Home() {
  // Example style data that would come from the style analysis
  const [styleData, setStyleData] = useState({
    styleKeywords: ['casual', 'streetwear', 'urban', 'minimalist'],
    styleCategories: ['contemporary', 'casual'],
    colors: ['black', 'white', 'gray'],
    gender: 'male'
  });

  // Example of manually filtering products - similar to your Python example
  useEffect(() => {
    // These would be the products fetched from our API
    const exampleProducts: Product[] = [
      {
        id: 1,
        name: "Fear of God Essentials Hoodie",
        brand: "Fear of God",
        price: "$110",
        description: "Oversized pullover hoodie in taupe",
        imageUrl: "https://cdn.example.com/hoodie.jpg",
        productUrl: "https://store.example.com/product123",
        gender: "male",
        tags: ["casual", "streetwear", "urban"]
      },
      {
        id: 2,
        name: "Zara Ruched Dress",
        brand: "Zara",
        price: "$59.99",
        description: "Slim fit ruched midi dress",
        imageUrl: "https://cdn.example.com/dress.jpg",
        productUrl: "https://store.example.com/product456",
        gender: "female",
        tags: ["elegant", "feminine"]
      },
      {
        id: 3,
        name: "Unisex Basic Tee",
        brand: "H&M",
        price: "$19.99",
        description: "Cotton t-shirt with relaxed fit",
        imageUrl: "https://cdn.example.com/tshirt.jpg",
        productUrl: "https://store.example.com/product789",
        gender: "ambiguous",
        tags: ["basic", "casual", "everyday"]
      }
    ];

    // Filter the products by gender and style keywords
    const filteredProducts = filterProducts(
      exampleProducts,
      styleData.gender,
      ['urban', 'streetwear']
    );

    // Log the filtered products to console in the same format as your Python example
    console.log("Filtered products based on gender and style keywords:");
    displayFilteredProducts(filteredProducts);

  }, [styleData.gender]);

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">TrendLens Fashion</h1>
        <p className="text-muted-foreground">Discover personalized fashion recommendations</p>
      </header>

      <main>
        <section className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Your Style Analysis</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Style Keywords */}
            <div className="p-6 border rounded-lg bg-background shadow-sm">
              <h3 className="font-medium mb-3">Style Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {styleData.styleKeywords.map((keyword, index) => (
                  <span key={index} className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

            {/* Color Palette */}
            <div className="p-6 border rounded-lg bg-background shadow-sm">
              <h3 className="font-medium mb-3">Color Palette</h3>
              <div className="flex flex-wrap gap-3">
                {styleData.colors.map((color, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div 
                      className="w-12 h-12 rounded-full border" 
                      style={{ backgroundColor: color }}
                    ></div>
                    <span className="text-xs mt-1">{color}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section>
          <ProductRecommendations 
            styleKeywords={styleData.styleKeywords}
            styleCategories={styleData.styleCategories}
            colors={styleData.colors}
            initialGender={styleData.gender}
          />
        </section>
      </main>
    </div>
  );
}