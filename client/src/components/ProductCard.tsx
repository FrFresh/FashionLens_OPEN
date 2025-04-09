import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SelectProduct } from "@db/schema";
import { ExternalLink } from "lucide-react";

interface ProductCardProps {
  product: SelectProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const hasProductUrl = !!product.productUrl;
  
  // Wrapper component to conditionally add link functionality
  const ImageWrapper = ({ children }: { children: React.ReactNode }) => {
    if (hasProductUrl) {
      return (
        <a 
          href={product.productUrl} 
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

  return (
    <Card className="overflow-hidden">
      <div className="relative w-full h-48 bg-gray-100">
        <ImageWrapper>
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform hover:scale-105 duration-200"
            onError={(e) => {
              // Import the handleImageError function from utils
              import('../utils/imageHelpers')
                .then(module => {
                  // Use the handleImageError function from the module
                  module.handleImageError(e, {
                    backupImageUrls: product.backupImageUrls as string[] | undefined,
                    backupImageUrl: product.backupImageUrl as string | undefined
                  });
                })
                .catch(() => {
                  // Fallback if import fails
                  const target = e.target as HTMLImageElement;
                  console.log(`Product image failed to load: ${target.src}`);
                  // Use a reliable placeholder service
                  target.src = `https://placehold.co/600x400/e2e8f0/1e293b?text=${encodeURIComponent(product.brand || 'Product')}`;
                  // Remove hover effect for placeholder
                  target.classList.remove('hover:scale-105');
                });
            }}
          />
        </ImageWrapper>
      </div>
      
      <CardContent className="p-4">
        {hasProductUrl ? (
          <a 
            href={product.productUrl} 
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
        
        {product.tags && product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {product.tags.map((tag, idx) => (
              <span key={idx} className="text-xs px-2 py-0.5 bg-secondary rounded-full">
                {tag}
              </span>
            ))}
          </div>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-0">
        {hasProductUrl ? (
          <Button variant="outline" className="w-full" asChild>
            <a 
              href={product.productUrl} 
              target="_blank" 
              rel="noopener noreferrer"
            >
              View on Retailer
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
