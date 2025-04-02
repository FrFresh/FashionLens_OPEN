import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import { Card, CardContent } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis } from "recharts";
import OutfitRecommendations from "@/components/OutfitRecommendations";
import { Link } from "wouter";
import { SelectProduct } from "@db/schema";

const getApiUrl = (path: string) => {
  return `/api${path}`;
};

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["/products"],
    queryFn: () => fetch(getApiUrl('/products')).then(res => res.json()),
  });

  // Access products array properly from API response
  const products = data?.products || [];

  return (
    <div className="pt-16">
      <section className="mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to TrendLens</h1>
        <p className="text-lg text-muted-foreground">
          Your personal fashion assistant powered by AI
        </p>
      </section>

      <section className="mb-12">
        <h2 className="text-2xl font-semibold mb-6">AI Outfit Recommendations</h2>
        <OutfitRecommendations />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Featured Products</h2>
            {isLoading ? (
              <div className="grid gap-4 animate-pulse">
                <div className="h-24 bg-muted rounded-md"></div>
                <div className="h-24 bg-muted rounded-md"></div>
                <div className="h-24 bg-muted rounded-md"></div>
              </div>
            ) : error ? (
              <p className="text-destructive">Error loading products</p>
            ) : (
              <div className="grid gap-4">
                {products.slice(0, 3).map((product: SelectProduct) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Style Analysis</h2>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Get personalized fashion recommendations based on your preferences
              </p>
              <div className="grid gap-2">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary"/>
                  <span>Color Analysis</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary"/>
                  <span>Fit Preferences</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary"/>
                  <span>Style Profile</span>
                </div>
              </div>
              <Link href="/style-analysis">
                <Button variant="outline" className="w-full">
                  Analyze My Style
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h2 className="text-2xl font-semibold mb-4">Price Tracking</h2>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Track prices and get alerts for your favorite items
              </p>
              <div className="h-[120px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { date: '2024-01', price: 89 },
                    { date: '2024-02', price: 79 },
                    { date: '2024-03', price: 95 }
                  ]}>
                    <Line type="monotone" dataKey="price" stroke="hsl(326, 73%, 45%)" />
                    <XAxis dataKey="date" />
                    <YAxis />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <Button variant="outline" className="w-full">Set Price Alert</Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}