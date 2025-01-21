import { useQuery } from "@tanstack/react-query";
import ProductCard from "@/components/ProductCard";
import { Card, CardContent } from "@/components/ui/card";

const getApiUrl = (path) => {
  // Replace with your actual API base URL if needed.
  return `http://localhost:5000${path}`;
};

export default function Home() {
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: () => fetch(getApiUrl('/api/products')).then(res => res.json()),
  });

  return (
    <div className="pt-16">
      <section className="mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to TrendLens</h1>
        <p className="text-lg text-muted-foreground">
          Your personal fashion assistant powered by AI
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Featured Products</h2>
            <div className="grid gap-4">
              {products?.slice(0, 3).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Style Analysis</h2>
            <p className="text-muted-foreground">
              Get personalized fashion recommendations based on your preferences
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Price Tracking</h2>
            <p className="text-muted-foreground">
              Track prices and get alerts for your favorite items
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}