import { 
  filterProductsByGender, 
  normalizeGender, 
  guessGenderFromTitle,
  GenderPreference
} from '../server/utils/genderFiltering';

console.log("=== Testing Gender Filtering Functions ===");

// Test data - sample products with different gender attributes
const testProducts = [
  {
    id: 1,
    name: "Men's Classic Oxford Shirt",
    gender: "male",
    price: "$59.99",
    description: "A timeless Oxford shirt for men",
    imageUrl: "https://example.com/shirt.jpg",
    brand: "Example Brand"
  },
  {
    id: 2,
    name: "Women's Summer Dress",
    gender: "female",
    price: "$79.99",
    description: "A lightweight summer dress",
    imageUrl: "https://example.com/dress.jpg",
    brand: "Example Brand"
  },
  {
    id: 3,
    name: "Unisex Denim Jacket",
    gender: "ambiguous",
    price: "$89.99",
    description: "A versatile denim jacket for everyone",
    imageUrl: "https://example.com/jacket.jpg",
    brand: "Example Brand"
  },
  {
    id: 4,
    name: "Classic T-Shirt",
    // No gender specified
    price: "$29.99",
    description: "A basic t-shirt",
    imageUrl: "https://example.com/tshirt.jpg",
    brand: "Example Brand"
  }
];

// Test normalizeGender function
console.log("\n--- Testing normalizeGender ---");
const genderTerms = [
  "male", "Men", "man", "boy", "mens", "masculine",
  "female", "Women", "woman", "girl", "ladies", "womens",
  "unisex", "neutral", "all", "everyone", "non-binary",
  undefined, null, ""
];

genderTerms.forEach(term => {
  console.log(`normalizeGender("${term}") = ${normalizeGender(term as string)}`);
});

// Test guessGenderFromTitle function
console.log("\n--- Testing guessGenderFromTitle ---");
const productTitles = [
  "Men's Slim Fit Shirt",
  "Women's Summer Dress",
  "Unisex Denim Jacket",
  "Classic T-Shirt",
  "Pleated Skirt",
  "Oxford Shoes for Men",
  "Floral Blouse",
  "Leather Belt",
  "Stiletto Heels",
  "Chelsea Boots",
  "Gender Neutral Hoodie"
];

productTitles.forEach(title => {
  console.log(`guessGenderFromTitle("${title}") = ${guessGenderFromTitle(title)}`);
});

// Test filterProductsByGender function
console.log("\n--- Testing filterProductsByGender ---");
const genderPreferences: GenderPreference[] = ["male", "female", "ambiguous", "all"];

genderPreferences.forEach(gender => {
  const filtered = filterProductsByGender(testProducts, gender);
  console.log(`\nFiltering for gender="${gender}": ${testProducts.length} → ${filtered.length} products`);
  filtered.forEach(product => {
    console.log(`- ${product.name} (gender: ${product.gender || "unspecified"})`);
  });
});

console.log("\n=== Testing Complete ===");