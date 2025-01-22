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
    <div className="space-y-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col mb-8">
        <h2 className="text-4xl font-bold tracking-tight mb-2">AI Outfit Recommendations</h2>
        <p className="text-xl text-muted-foreground">Your personal fashion assistant powered by AI</p>
      </div>

      <div className="flex justify-between items-center mb-8">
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
        <div className="overflow-hidden rounded-xl" ref={emblaRef}>
          <div className="flex">
            {outfits.map((outfit) => (
              <div key={outfit.id} className="flex-[0_0_100%] min-w-0">
                <Card className="m-4 overflow-hidden hover:shadow-lg transition-shadow duration-200">
                  <CardContent className="p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div>
                        <div className="relative rounded-lg overflow-hidden mb-6" style={{ paddingBottom: '100%' }}>
                          <img
                            src={outfit.imageUrl}
                            alt={outfit.name}
                            className="absolute inset-0 w-full h-full object-cover transform hover:scale-105 transition-transform duration-200"
                          />
                        </div>
                        <h3 className="text-2xl font-semibold mb-3">{outfit.name}</h3>
                        <p className="text-muted-foreground mb-6 text-lg">
                          {outfit.description}
                        </p>
                        <div className="flex flex-wrap gap-2 text-sm">
                          <span className="px-3 py-1.5 bg-secondary rounded-full font-medium">{outfit.style}</span>
                          <span className="px-3 py-1.5 bg-secondary rounded-full font-medium">{outfit.occasion}</span>
                          <span className="px-3 py-1.5 bg-secondary rounded-full font-medium">{outfit.season}</span>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h4 className="text-xl font-semibold">Included Items</h4>
                        <div className="grid gap-6">
                          {outfit.items?.map((item, index) => (
                            <div
                              key={index}
                              className="border rounded-lg overflow-hidden hover:border-primary transition-colors duration-200"
                            >
                              <div className="relative" style={{ paddingBottom: '75%' }}>
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="absolute inset-0 w-full h-full object-cover transform hover:scale-105 transition-transform duration-200"
                                />
                              </div>
                              <div className="p-4">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-semibold text-lg">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {item.brand}
                                    </p>
                                  </div>
                                  <p className="font-semibold text-lg">${item.price}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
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
          className={`absolute left-6 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm hover:bg-background ${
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
          className={`absolute right-6 top-1/2 -translate-y-1/2 z-10 bg-background/80 backdrop-blur-sm hover:bg-background ${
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