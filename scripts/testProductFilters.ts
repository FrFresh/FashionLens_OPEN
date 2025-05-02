import { 
  filterProductsByStyle,
  filterProductsByPrice,
  filterProductsByBrand,
  filterProductsBySource,
  applyAllFilters
} from '../client/src/utils/productFilters';

console.log("=== Testing Product Filtering Functions ===");

// Test data - sample products with various attributes
const testProducts = [
  {
    id: 1,
    name: "Men's Classic Oxford Shirt",
    gender: "male",
    price: "$59.99",
    description: "A timeless Oxford shirt for men",
    imageUrl: "https://example.com/shirt.jpg",
    brand: "Zara",
    source: "zara",
    tags: ["classic", "formal", "oxford", "button-down"]
  },
  {
    id: 2,
    name: "Women's Summer Dress",
    gender: "female",
    price: "$79.99",
    description: "A lightweight summer dress",
    imageUrl: "https://example.com/dress.jpg",
    brand: "H&M",
    source: "hm",
    tags: ["summer", "floral", "casual", "midi"]
  },
  {
    id: 3,
    name: "Unisex Denim Jacket",
    gender: "ambiguous",
    price: "$89.99",
    description: "A versatile denim jacket for everyone",
    imageUrl: "https://example.com/jacket.jpg",
    brand: "Levi's",
    source: "levis",
    tags: ["denim", "casual", "outerwear", "vintage"]
  },
  {
    id: 4,
    name: "Luxury Cashmere Sweater",
    gender: "ambiguous",
    price: "$129.99",
    description: "Premium cashmere sweater with ribbed detailing",
    imageUrl: "https://example.com/sweater.jpg",
    brand: "Gucci",
    source: "nordstrom",
    tags: ["luxury", "knitwear", "cashmere", "winter"]
  },
  {
    id: 5,
    name: "Designer Leather Handbag",
    gender: "female",
    price: "$299.99",
    description: "Genuine leather designer handbag",
    imageUrl: "https://example.com/handbag.jpg",
    brand: "Prada",
    source: "farfetch",
    tags: ["leather", "luxury", "accessory", "designer"]
  }
];

// Test style keyword filtering
console.log("\n--- Testing filterProductsByStyle ---");
const styleTests = [
  ["luxury"],
  ["casual", "vintage"],
  ["formal", "business"],
  ["nonexistent"]
];

styleTests.forEach(keywords => {
  const filtered = filterProductsByStyle(testProducts, keywords);
  console.log(`\nStyle keywords: ${keywords.join(', ')}`);
  filtered.forEach(product => {
    console.log(`- ${product.name} (tags: ${product.tags?.join(', ')})`);
  });
});

// Test price filtering
console.log("\n--- Testing filterProductsByPrice ---");
const priceTests = [
  { min: 0, max: 70 },
  { min: 80, max: 200 },
  { min: 200, max: undefined },
  { min: undefined, max: 100 }
];

priceTests.forEach(({ min, max }) => {
  const filtered = filterProductsByPrice(testProducts, min, max);
  console.log(`\nPrice range: $${min || 0} - $${max || '∞'}`);
  filtered.forEach(product => {
    console.log(`- ${product.name} (price: ${product.price})`);
  });
});

// Test brand filtering
console.log("\n--- Testing filterProductsByBrand ---");
const brandTests = [
  ["Gucci", "Prada"],
  ["Levi's"],
  ["Unknown Brand"]
];

brandTests.forEach(brands => {
  const filtered = filterProductsByBrand(testProducts, brands);
  console.log(`\nBrands: ${brands.join(', ')}`);
  filtered.forEach(product => {
    console.log(`- ${product.name} (brand: ${product.brand})`);
  });
});

// Test source filtering
console.log("\n--- Testing filterProductsBySource ---");
const sourceTests = [
  ["nordstrom", "farfetch"],
  ["zara"],
  ["unknown"]
];

sourceTests.forEach(sources => {
  const filtered = filterProductsBySource(testProducts, sources);
  console.log(`\nSources: ${sources.join(', ')}`);
  filtered.forEach(product => {
    console.log(`- ${product.name} (source: ${product.source})`);
  });
});

// Test combined filtering
console.log("\n--- Testing applyAllFilters ---");
const combinedTests = [
  {
    styleKeywords: ["luxury"],
    minPrice: 100,
    brands: ["Gucci", "Prada"]
  },
  {
    styleKeywords: ["casual"],
    maxPrice: 90,
    sources: ["levis", "hm"]
  }
];

combinedTests.forEach((filters, index) => {
  const filtered = applyAllFilters(testProducts, filters);
  console.log(`\nCombined filter #${index + 1}:`);
  console.log(JSON.stringify(filters, null, 2));
  console.log(`Results (${filtered.length}):`);
  filtered.forEach(product => {
    console.log(`- ${product.name} (price: ${product.price}, brand: ${product.brand}, source: ${product.source})`);
  });
});

console.log("\n=== Testing Complete ===");