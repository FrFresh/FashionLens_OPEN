import { useState, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { fetchOutfitRecommendations } from '@/lib/services/fashion-api';
import { useQuery } from '@tanstack/react-query';

interface Outfit {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  style: string;
  occasion: string;
  season: string;
  items: Array<{
    name: string;
    brand: string;
    price: number;
    imageUrl: string;
  }>;
}

export default function OutfitRecommendations() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // Fetch outfit recommendations using React Query
  const { data: outfits = [], isLoading, error } = useQuery({
    queryKey: ['outfitRecommendations'],
    queryFn: () => fetchOutfitRecommendations({}),
  });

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

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-64 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">Error loading outfit recommendations</p>
        </CardContent>
      </Card>
    );
  }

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
                    {outfit.items.map((item, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center"
                      >
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.brand}
                          </p>
                        </div>
                        <p className="font-medium">${item.price}</p>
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