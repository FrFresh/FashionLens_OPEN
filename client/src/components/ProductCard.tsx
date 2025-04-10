import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SelectProduct } from "@db/schema";
import { ExternalLink } from "lucide-react";
import { handleImageError, ImageFallbackOptions } from '../utils/imageHelpers';

interface ProductCardProps {
  product: SelectProduct;
}

// We just need a type for runtime fallback handling, no need to extend the schema type
interface ImageFallbackData {
  backupImageUrl?: string | null;
  backupImageUrls?: string[] | null;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Get only the fallback-related fields without modifying the product type
  const imageFallbackData: ImageFallbackData = {
    backupImageUrl: (product as any).backupImageUrl,
    backupImageUrls: (product as any).backupImageUrls
  };
  
  // Safely access productUrl (can be null in database)
  const productUrl = product.productUrl || undefined;
  const hasProductUrl = !!productUrl;
  
  // Helper to safely extract tags from JSON data
  const getTags = (): string[] => {
    if (!product.tags) return [];
    
    try {
      // Handle if it's already a string array
      if (Array.isArray(product.tags)) return product.tags as string[];
      
      // Handle if it's a JSON string
      if (typeof product.tags === 'string') {
        try {
          const parsed = JSON.parse(product.tags);
          return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
          return [];
        }
      }
      
      // Handle if it's an object with specific structure
      if (typeof product.tags === 'object' && product.tags !== null) {
        return Object.values(product.tags).filter(v => typeof v === 'string') as string[];
      }
      
      return [];
    } catch (e) {
      console.error('Error parsing tags:', e);
      return [];
    }
  };
  
  // Extract tags safely
  const tags = getTags();
  
  // Wrapper component to conditionally add link functionality
  const ImageWrapper = ({ children }: { children: React.ReactNode }) => {
    if (hasProductUrl) {
      return (
        <a 
          href={productUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="block transition-opacity hover:opacity-90"
        >
          {children}
        </a>
      );
    }
    return <>{children}</>;
  };

  // Create options object for image error handling
  const imageFallbackOptions: ImageFallbackOptions = {
    backupImageUrl: imageFallbackData.backupImageUrl ? String(imageFallbackData.backupImageUrl) : undefined,
    backupImageUrls: imageFallbackData.backupImageUrls as string[] | undefined
  };

  return (
    <Card className="overflow-hidden">
      <div className="relative w-full h-48 bg-gray-100">
        <ImageWrapper>
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform hover:scale-105 duration-200"
            onError={(e) => {
              try {
                // Direct use of imported function
                handleImageError(e, imageFallbackOptions);
              } catch (error) {
                // Fallback if direct use fails
                const target = e.target as HTMLImageElement;
                console.log(`Product image failed to load: ${target.src}`);
                // Use a reliable placeholder service
                target.src = `https://placehold.co/600x400/e2e8f0/1e293b?text=${encodeURIComponent(product.brand || 'Product')}`;
                // Remove hover effect for placeholder
                target.classList.remove('hover:scale-105');
              }
            }}
          />
        </ImageWrapper>
      </div>
      
      <CardContent className="p-4">
        {hasProductUrl ? (
          <a 
            href={productUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="hover:underline"
          >
            <h3 className="font-semibold text-lg flex items-center gap-1">
              {product.name}
              <ExternalLink className="h-3 w-3 inline-block opacity-50" />
            </h3>
          </a>
        ) : (
          <h3 className="font-semibold text-lg">{product.name}</h3>
        )}
        
        <p className="text-sm text-muted-foreground">{product.brand}</p>
        <p className="mt-2 font-medium">
          {typeof product.price === 'string' && product.price.startsWith('$') 
            ? product.price 
            : `$${product.price}`}
        </p>
        
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {tags.map((tag, idx) => (
              <span key={idx} className="text-xs px-2 py-0.5 bg-secondary rounded-full">
                {tag}
              </span>
            ))}
          </div>
        )}
        
        {product.source && (
          <div className="mt-2 text-xs text-muted-foreground flex items-center">
            <span className="px-2 py-1 bg-secondary/50 rounded-sm">
              {product.source}
            </span>
          </div>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        {hasProductUrl ? (
          <Button variant="outline" className="w-full" asChild>
            <a 
              href={productUrl} 
              target="_blank" 
              rel="noopener noreferrer"
            >
              View on {product.source || 'Retailer'}
            </a>
          </Button>
        ) : (
          <Button variant="outline" className="w-full">
            View Details
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
