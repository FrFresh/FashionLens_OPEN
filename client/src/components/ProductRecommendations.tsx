import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, ShoppingBag, Tag } from 'lucide-react';

// Product type definition matching our API
interface Product {
  id: number;
  name: string;
  brand: string;
  price: string;
  description: string;
  imageUrl: string;
  productUrl?: string;
  backupImageUrl?: string;
  backupImageUrls?: string[];
  tags?: string[];
  colors?: string[];
  sizes?: string[];
  gender?: string;
  relevanceScore?: number;
  matchingTags?: string[];
  source?: string;
}

// Props for the component
interface ProductRecommendationsProps {
  styleKeywords?: string[];
  styleCategories?: string[];
  colors?: string[];
  initialGender?: string;
}

/**
 * Component to display product recommendations with filtering options
 */
export default function ProductRecommendations({
  styleKeywords = [],
  styleCategories = [],
  colors = [],
  initialGender = 'auto'
}: ProductRecommendationsProps) {
  // State for gender filter
  const [selectedGender, setSelectedGender] = useState<string>(initialGender);
  
  // Fetch products from the API
  const { data: products, isLoading, isError, refetch } = useQuery<Product[]>({
    queryKey: ['products', styleKeywords, styleCategories, colors, selectedGender],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      if (styleKeywords.length > 0) {
        params.append('keywords', styleKeywords.join(','));
      }
      
      if (styleCategories.length > 0) {
        params.append('categories', styleCategories.join(','));
      }
      
      if (colors.length > 0) {
        params.append('colors', colors.join(','));
      }
      
      params.append('gender', selectedGender);
      
      const response = await fetch(`/api/product-recommendations?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch product recommendations');
      }
      
      const data = await response.json();
      return data.recommendations || [];
    },
    enabled: styleKeywords.length > 0 || styleCategories.length > 0 || colors.length > 0
  });
  
  // Handle gender change
  const handleGenderChange = (value: string) => {
    setSelectedGender(value);
  };

  // Effect to refetch when gender changes
  useEffect(() => {
    refetch();
  }, [selectedGender, refetch]);
  
  // Handle image loading error by trying backup images
  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>, product: Product) => {
    const img = event.currentTarget;
    
    // Try backup image if available
    if (product.backupImageUrl && img.src !== product.backupImageUrl) {
      img.src = product.backupImageUrl;
      return;
    }
    
    // Try from backup array if available
    if (product.backupImageUrls && product.backupImageUrls.length > 0) {
      // Find current index in the backup array
      const currentIndex = product.backupImageUrls.indexOf(img.src);
      
      // If not found or not last, try next image
      if (currentIndex < 0 || currentIndex < product.backupImageUrls.length - 1) {
        const nextIndex = currentIndex < 0 ? 0 : currentIndex + 1;
        img.src = product.backupImageUrls[nextIndex];
        return;
      }
    }
    
    // If all else fails, use a placeholder
    img.src = "/images/product-placeholder.png";
  };
  
  return (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Product Recommendations</h2>
        
        {/* Gender selection filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Filter By:</span>
          <Select value={selectedGender} onValueChange={handleGenderChange}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auto">All Products</SelectItem>
              <SelectItem value="male">Men</SelectItem>
              <SelectItem value="female">Women</SelectItem>
              <SelectItem value="ambiguous">Unisex</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {/* Loading state */}
      {isLoading && (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          <span className="ml-3">Loading recommendations...</span>
        </div>
      )}
      
      {/* Error state */}
      {isError && (
        <div className="p-6 text-center border rounded-lg bg-muted/20">
          <p>Sorry, we couldn't load product recommendations.</p>
          <Button onClick={() => refetch()} className="mt-3">Try Again</Button>
        </div>
      )}
      
      {/* Empty state */}
      {!isLoading && !isError && (!products || products.length === 0) && (
        <div className="p-6 text-center border rounded-lg bg-muted/20">
          <p>No product recommendations found for your criteria.</p>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your style preferences or gender filter.</p>
        </div>
      )}
      
      {/* Products grid */}
      {!isLoading && !isError && products && products.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={`${product.source}-${product.id}`} className="overflow-hidden transition-all hover:shadow-lg">
              {/* Product image */}
              <div className="aspect-[4/3] relative overflow-hidden bg-muted/20">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="object-cover w-full h-full hover:scale-105 transition-transform"
                  onError={(e) => handleImageError(e, product)}
                />
                
                {/* Brand badge */}
                <div className="absolute top-3 left-3">
                  <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
                    {product.brand}
                  </Badge>
                </div>
                
                {/* Gender badge if available */}
                {product.gender && (
                  <div className="absolute top-3 right-3">
                    <Badge variant="outline" className="bg-background/80 backdrop-blur-sm">
                      {product.gender === 'male' ? 'Men' : 
                       product.gender === 'female' ? 'Women' : 'Unisex'}
                    </Badge>
                  </div>
                )}
              </div>
              
              <CardHeader className="py-4">
                <CardTitle className="line-clamp-1 text-lg">{product.name}</CardTitle>
                <CardDescription className="flex justify-between items-center">
                  <span className="font-medium text-primary">{product.price}</span>
                  <span className="text-xs text-muted-foreground">{product.source}</span>
                </CardDescription>
              </CardHeader>
              
              <CardContent className="py-2">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {product.description}
                </p>
                
                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {product.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        <Tag className="h-3 w-3 mr-1" />
                        {tag.replace('keyword:', '')}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
              
              <CardFooter className="pt-2 pb-4">
                {product.productUrl && (
                  <Button 
                    variant="default" 
                    className="w-full"
                    onClick={() => window.open(product.productUrl, '_blank')}
                  >
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    View Product
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}