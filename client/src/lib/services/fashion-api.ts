import { env } from "../env";

interface FashionItem {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: string;
  imageUrl: string;
  colors: string[];
  sizes: string[];
}

interface OutfitRecommendation {
  id: string;
  name: string;
  description: string;
  style: string;
  occasion: string;
  season: string;
  items: FashionItem[];
  imageUrl: string;
}

class FashionAPIError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'FashionAPIError';
  }
}

export async function fetchOutfitRecommendations(params: {
  style?: string;
  occasion?: string;
  season?: string;
}): Promise<OutfitRecommendation[]> {
  try {
    const queryParams = new URLSearchParams();
    if (params.style) queryParams.append('style', params.style);
    if (params.occasion) queryParams.append('occasion', params.occasion);
    if (params.season) queryParams.append('season', params.season);

    const url = `/api/outfits${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    console.log('Fetching outfits from:', url);

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new FashionAPIError('Failed to fetch outfit recommendations', response.status);
    }

    const data = await response.json();
    console.log('Received outfit data:', data);
    return data;
  } catch (error) {
    console.error('Error fetching outfit recommendations:', error);
    throw error instanceof FashionAPIError ? error : new FashionAPIError('Failed to fetch outfit recommendations');
  }
}

export async function searchFashionItems(query: string): Promise<FashionItem[]> {
  try {
    const response = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`, {
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new FashionAPIError('Failed to search fashion items', response.status);
    }

    const data = await response.json();
    return Array.isArray(data.products) ? data.products.slice(0, 3) : [];
  } catch (error) {
    console.error('Error searching fashion items:', error);
    throw error instanceof FashionAPIError ? error : new FashionAPIError('Failed to search fashion items');
  }
}