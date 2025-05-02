import React, { useState } from 'react';
import ProductRecommendations from '../components/ProductRecommendations';

export default function Home() {
  // Example style data that would come from the style analysis
  const [styleData, setStyleData] = useState({
    styleKeywords: ['casual', 'streetwear', 'urban', 'minimalist'],
    styleCategories: ['contemporary', 'casual'],
    colors: ['black', 'white', 'gray'],
    gender: 'male'
  });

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