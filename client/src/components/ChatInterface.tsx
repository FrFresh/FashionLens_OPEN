import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Product {
  id: number;
  name: string;
  brand: string;
  price: string;
  description: string;
  imageUrl: string;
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
    setMessages(prev => [...prev, userMessage]);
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
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: data.response,
        suggestions: data.suggestions 
      }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I apologize, but I'm having trouble responding right now. Please try again." 
      }]);
    }
  };

  const renderProduct = (product: Product) => (
    <Card key={product.id} className="mb-2 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="w-20 h-20 relative rounded-md overflow-hidden">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="object-cover w-full h-full"
            />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold">{product.name}</h4>
            <p className="text-sm text-muted-foreground">{product.brand}</p>
            <p className="text-sm font-medium">${product.price}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="h-[600px] flex flex-col">
      <ScrollArea className="flex-1 p-4">
        {messages.map((message, i) => (
          <div
            key={i}
            className={`mb-4 ${
              message.role === "assistant" ? "text-primary" : "text-foreground"
            }`}
          >
            <p className="text-sm font-medium mb-1">
              {message.role === "assistant" ? "TrendLens" : "You"}
            </p>
            <p className="text-sm whitespace-pre-line">{message.content}</p>
            {message.suggestions && message.suggestions.length > 0 && (
              <div className="mt-4 space-y-2">
                {message.suggestions.map(renderProduct)}
              </div>
            )}
          </div>
        ))}
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about style recommendations..."
            className="flex-1"
          />
          <Button type="submit">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}