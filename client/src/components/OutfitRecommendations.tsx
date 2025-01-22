import { useState, useEffect } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  gender: string;
  items: Array<{
    id: number;
    name: string;
    brand: string;
    price: string;
    imageUrl: string;
  }>;
}

export default function OutfitRecommendations() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [selectedGender, setSelectedGender] = useState<string>("all");

  // Fetch outfit recommendations using React Query
  const { data: outfits = [], isLoading, error } = useQuery({
    queryKey: ['outfitRecommendations', selectedGender],
    queryFn: () => fetchOutfitRecommendations({
      gender: selectedGender === "all" ? undefined : selectedGender,
    }),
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
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Your personal fashion assistant powered by AI</h2>
        <Select value={selectedGender} onValueChange={setSelectedGender}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Filter by gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="male">Men</SelectItem>
            <SelectItem value="female">Women</SelectItem>
            <SelectItem value="unisex">Unisex</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="relative">
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {outfits.map((outfit) => (
              <div key={outfit.id} className="flex-[0_0_100%] min-w-0">
                <Card className="m-4">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <div className="aspect-square relative mb-4">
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
                        <div className="flex gap-2 text-sm text-muted-foreground">
                          <span className="px-2 py-1 bg-secondary rounded-md">{outfit.style}</span>
                          <span className="px-2 py-1 bg-secondary rounded-md">{outfit.occasion}</span>
                          <span className="px-2 py-1 bg-secondary rounded-md">{outfit.season}</span>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-lg font-semibold">Included Items</h4>
                        {outfit.items?.map((item, index) => (
                          <div
                            key={index}
                            className="border rounded-lg p-4"
                          >
                            <div className="aspect-video relative mb-3">
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="rounded-lg object-cover w-full h-full"
                              />
                            </div>
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {item.brand}
                                </p>
                              </div>
                              <p className="font-medium">${item.price}</p>
                            </div>
                          </div>
                        ))}
                      </div>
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
    </div>
  );
}