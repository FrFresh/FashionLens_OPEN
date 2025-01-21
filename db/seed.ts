
import { db } from "./index";
import { products } from "./schema";

async function seed() {
  await db.insert(products).values([
    {
      id: 1,
      name: "Classic Denim Jacket",
      price: 89.99,
      category: "jacket",
      description: "Timeless blue denim jacket with brass buttons"
    },
    {
      id: 2,
      name: "Leather Bomber Jacket",
      price: 199.99,
      category: "jacket",
      description: "Premium leather bomber jacket in black"
    },
    {
      id: 3,
      name: "Slim Fit Chinos",
      price: 59.99,
      category: "pants",
      description: "Comfortable cotton chinos in khaki"
    }
  ]);
}

seed();
