import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { handleImageError } from "../utils/imageHelpers";

interface Product {
  id: number;
  name: string;
  brand: string;
  price: string;
  description: string;
  imageUrl: string;
  productUrl?: string; // URL to the product page
  backupImageUrl?: string; // Backup image URL to try if primary fails
  backupImageUrls?: string[]; // Array of backup image URLs to try sequentially
  tags?: string[];
  colors?: string[];
  sizes?: string[];
  relevanceScore?: number;
  matchingTags?: string[];
  source?: string; // Source platform (SSENSE, Zalando, etc.)
}

interface ChatMessage {
  role: string;
  content: string;
  suggestions?: Product[];
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
  setMessages: (messages: ChatMessage[]) => void;
}

export default function ChatInterface({ messages, setMessages }: ChatInterfaceProps) {
  const [input, setInput] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages([...messages, userMessage]);
    setInput("");

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: input })
      });

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      setMessages([...messages, userMessage, { 
        role: "assistant", 
        content: data.response,
        suggestions: data.suggestions 
      }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([...messages, userMessage, { 
        role: "assistant", 
        content: "I apologize, but I'm having trouble responding right now. Please try again." 
      }]);
    }
  };

  const renderProduct = (product: Product) => (
    <Card key={product.id} className="mb-4 hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex gap-6">
          <div className="w-32 h-32 relative rounded-lg overflow-hidden flex-shrink-0">
            {product.productUrl ? (
              <a 
                href={product.productUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                title="View product details"
                className="block h-full w-full"
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-cover transform hover:scale-105 transition-transform duration-200"
                  onError={(e) => {
                    try {
                      // Direct use of imported function
                      handleImageError(e, {
                        backupImageUrls: product.backupImageUrls,
                        backupImageUrl: product.backupImageUrl
                      });
                    } catch (error) {
                      // Fallback if direct use fails
                      const target = e.target as HTMLImageElement;
                      console.log(`Image failed to load: ${target.src}`);
                      target.src = `https://placehold.co/600x600/e2e8f0/1e293b?text=${encodeURIComponent(product.brand || 'Product')}`;
                      // Remove hover effect for placeholder
                      target.classList.remove('hover:scale-105');
                    }
                  }}
                />
              </a>
            ) : (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover transform hover:scale-105 transition-transform duration-200"
                onError={(e) => {
                  try {
                    // Direct use of imported function
                    handleImageError(e, {
                      backupImageUrls: product.backupImageUrls,
                      backupImageUrl: product.backupImageUrl
                    });
                  } catch (error) {
                    // Fallback if direct use fails
                    const target = e.target as HTMLImageElement;
                    console.log(`Image failed to load: ${target.src}`);
                    target.src = `https://placehold.co/600x600/e2e8f0/1e293b?text=${encodeURIComponent(product.brand || 'Product')}`;
                    // Remove hover effect for placeholder
                    target.classList.remove('hover:scale-105');
                  }
                }}
              />
            )}
          </div>
          <div className="flex-1 space-y-2">
            <div>
              {product.productUrl ? (
                <a 
                  href={product.productUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:underline"
                  title="View product on retailer website"
                >
                  <h4 className="text-lg font-semibold flex items-center">
                    {product.name}
                    <ExternalLink className="h-3 w-3 ml-1 inline-block opacity-50" />
                  </h4>
                </a>
              ) : (
                <h4 className="text-lg font-semibold">{product.name}</h4>
              )}
              <p className="text-sm text-muted-foreground">
                {product.brand}
                {product.source && (
                  <span className="ml-2 text-xs px-1.5 py-0.5 bg-secondary/50 rounded-sm inline-block">
                    {product.source}
                  </span>
                )}
              </p>
            </div>
            <p className="text-base">{product.description}</p>
            <p className="text-lg font-semibold">{product.price.startsWith('$') ? product.price : `$${product.price}`}</p>
            {product.tags && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
            {product.colors && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Available colors:</span>
                {product.colors.join(", ")}
              </div>
            )}
            {product.sizes && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Sizes:</span>
                {product.sizes.join(", ")}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="h-[600px] flex flex-col">
      <ScrollArea className="flex-1 p-6">
        <div className="space-y-6">
          {messages.map((message, i) => (
            <div
              key={i}
              className={`${
                message.role === "assistant" ? "text-primary" : "text-foreground"
              }`}
            >
              <div className="flex items-start gap-2 mb-2">
                <span className="font-medium">
                  {message.role === "assistant" ? (
                    <div className="flex items-center gap-1">
                      <img src="/images/logo.png" alt="TrendLens" className="h-5 w-auto" />
                      <span>TrendLens</span>
                    </div>
                  ) : "You"}
                </span>
              </div>
              <div className="pl-6">
                <p className="text-base whitespace-pre-line mb-4">{message.content}</p>
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="space-y-4 mt-4">
                    {message.suggestions.map(renderProduct)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about style recommendations..."
            className="flex-1"
          />
          <Button type="submit" size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}