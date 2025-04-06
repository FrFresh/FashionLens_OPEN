import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="container mx-auto min-h-[70vh] px-6 flex items-center justify-center">
      <div className="max-w-3xl mx-auto text-center space-y-8">
        <div className="space-y-2">
          <h1 className="text-9xl font-bold text-primary/20">404</h1>
          <h2 className="text-3xl font-bold">Page Not Found</h2>
          <p className="text-muted-foreground mt-4 max-w-md mx-auto">
            Oops! The page you're looking for doesn't exist or has been moved.
          </p>
        </div>
        
        <div className="flex gap-4 justify-center">
          <Link href="/">
            <Button className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          
          <Link href="/style-analysis">
            <Button variant="outline">Try Style Analysis</Button>
          </Link>
        </div>
        
        {/* Decorative elements */}
        <div className="grid grid-cols-4 gap-4 max-w-xs mx-auto mt-12 opacity-50">
          {Array.from({ length: 4 }).map((_, index) => (
            <div 
              key={index} 
              className="aspect-square rounded-lg" 
              style={{ 
                backgroundColor: `hsl(${220 + index * 30}, 70%, 60%)`,
                opacity: 0.7 - (index * 0.1)
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
