import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bell, Link as LinkIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PriceTrackerProps {
  productId?: number;
  priceHistory?: Array<{
    timestamp: string;
    price: number;
  }>;
}

export default function PriceTracker({ productId, priceHistory = [] }: PriceTrackerProps) {
  const [productUrl, setProductUrl] = useState("");
  const [email, setEmail] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/price-alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productUrl,
          email,
          targetPrice: parseFloat(targetPrice),
        }),
      });

      if (!response.ok) throw new Error('Failed to set price alert');

      toast({
        title: "Price Alert Set",
        description: "We'll notify you when the price reaches your target.",
      });

      // Clear form
      setProductUrl("");
      setTargetPrice("");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to set price alert. Please try again.",
      });
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-lg">Price Tracking</h3>
          <Button variant="outline" size="sm">
            <Bell className="h-4 w-4 mr-2" />
            Manage Alerts
          </Button>
        </div>

        <div className="space-y-6">
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={priceHistory}>
                <XAxis
                  dataKey="timestamp"
                  tickFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <YAxis
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value: number) => [`$${value}`, "Price"]}
                />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="hsl(326, 73%, 45%)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="productUrl">Product URL</Label>
              <div className="flex gap-2">
                <Input
                  id="productUrl"
                  placeholder="Paste product URL here"
                  value={productUrl}
                  onChange={(e) => setProductUrl(e.target.value)}
                  type="url"
                  required
                />
                <Button 
                  type="button" 
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    const url = window.location.href;
                    setProductUrl(url);
                  }}
                >
                  <LinkIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email for notifications</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetPrice">Target Price</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  $
                </span>
                <Input
                  id="targetPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  className="pl-7"
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              Set Price Alert
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}