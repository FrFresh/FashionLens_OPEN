import { useState, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Outfit {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  pieces: Array<{
    name: string;
    brand: string;
    price: number;
  }>;
}

export default function OutfitRecommendations() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };

    emblaApi.on('select', onSelect);
    onSelect();

    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  // Temporary mock data - will be replaced with AI-generated recommendations
  useEffect(() => {
    setOutfits([
      {
        id: '1',
        name: 'Casual Spring Look',
        description: 'Perfect for a weekend brunch or casual meetup',
        imageUrl: 'https://placehold.co/600x400/png',
        pieces: [
          { name: 'White Cotton T-Shirt', brand: 'Essentials', price: 29.99 },
          { name: 'Light Wash Jeans', brand: 'Denim Co', price: 79.99 },
          { name: 'Canvas Sneakers', brand: 'Urban Walk', price: 59.99 },
        ],
      },
      {
        id: '2',
        name: 'Business Casual',
        description: 'Sophisticated yet comfortable office attire',
        imageUrl: 'https://placehold.co/600x400/png',
        pieces: [
          { name: 'Navy Blazer', brand: 'Professional Line', price: 129.99 },
          { name: 'Slim Fit Chinos', brand: 'Modern Basics', price: 69.99 },
          { name: 'Oxford Shirt', brand: 'Classic Wear', price: 49.99 },
        ],
      },
    ]);
  }, []);

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {outfits.map((outfit) => (
            <div key={outfit.id} className="flex-[0_0_100%] min-w-0">
              <Card className="m-4">
                <CardContent className="p-6">
                  <div className="aspect-video relative mb-4">
                    <img
                      src={outfit.imageUrl}
                      alt={outfit.name}
                      className="rounded-lg object-cover w-full h-full"
                    />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{outfit.name}</h3>
                  <p className="text-muted-foreground mb-4">
                    {outfit.description}
                  </p>
                  <div className="space-y-2">
                    {outfit.pieces.map((piece, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium">{piece.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {piece.brand}
                          </p>
                        </div>
                        <p className="font-medium">${piece.price}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
      
      <Button
        variant="outline"
        size="icon"
        className={`absolute left-2 top-1/2 -translate-y-1/2 z-10 ${
          !canScrollPrev && 'opacity-50 cursor-not-allowed'
        }`}
        disabled={!canScrollPrev}
        onClick={() => emblaApi?.scrollPrev()}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <Button
        variant="outline"
        size="icon"
        className={`absolute right-2 top-1/2 -translate-y-1/2 z-10 ${
          !canScrollNext && 'opacity-50 cursor-not-allowed'
        }`}
        disabled={!canScrollNext}
        onClick={() => emblaApi?.scrollNext()}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
