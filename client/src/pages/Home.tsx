import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/ProductCard";
import { Card, CardContent } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis } from "recharts";
import OutfitRecommendations from "@/components/OutfitRecommendations";
import { Link } from "wouter";
import { SelectProduct } from "@db/schema";
import { Smartphone, ArrowRightCircle, Camera, BadgeCheck } from "lucide-react";

const getApiUrl = (path: string) => {
  return `/api${path}`;
};

// Sample gradients for colored squares (mimicking design)
const gradients = [
  "linear-gradient(135deg, #8093ff, #5469ff)",
  "linear-gradient(135deg, #ff80bf, #ff549f)",
  "linear-gradient(135deg, #80ffea, #54fff0)"
];

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["/products"],
    queryFn: () => fetch(getApiUrl('/products')).then(res => res.json()),
  });

  // Access products array properly from API response
  const products = data?.products || [];

  return (
    <div className="min-h-screen">
      {/* Hero Section - Inspired by first screenshot */}
      <section className="relative py-20 overflow-hidden">
        {/* Decorative elements - colored squares */}
        <div className="absolute top-20 left-0 w-24 h-24 rounded-lg opacity-80" 
             style={{ background: gradients[0] }}></div>
        <div className="absolute top-40 right-0 w-24 h-24 rounded-lg opacity-80" 
             style={{ background: gradients[1] }}></div>
        <div className="absolute bottom-10 left-10 w-16 h-16 rounded-lg opacity-70" 
             style={{ background: gradients[2] }}></div>
             
        {/* Main hero content */}
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mx-auto max-w-4xl">
            <h1 className="text-6xl font-bold mb-4 tracking-tight">Seeing the Unseen</h1>
            <p className="text-xl text-primary mb-10">
              Visual Intelligence: AI-Powered Fashion Analysis
            </p>
            
            <div className="flex justify-center gap-3 mb-12">
              <Button className="rounded-full">
                Get Started
              </Button>
              <Button variant="outline" className="rounded-full">
                Join Beta
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full">
                <ArrowRightCircle />
              </Button>
            </div>
            
            {/* Fashion inspiration grid */}
            <div className="max-w-3xl mx-auto mt-12">
              <div className="grid grid-cols-3 gap-4">
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img 
                    src="/uploads/fashion/4amycmu9zxg21.jpg" 
                    alt="Urban Style"
                    className="w-full h-full object-cover"
                  />
                  <div className="text-center pt-2 text-sm">Urban Style</div>
                </div>
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img 
                    src="/uploads/fashion/cua3vw9cvgn21.jpg" 
                    alt="Statement Style"
                    className="w-full h-full object-cover"
                  />
                  <div className="text-center pt-2 text-sm">Statement Style</div>
                </div>
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img 
                    src="/uploads/fashion/skejpips64re1.webp" 
                    alt="Modern Style"
                    className="w-full h-full object-cover"
                  />
                  <div className="text-center pt-2 text-sm">Modern Style</div>
                </div>
              </div>
            </div>
            
            {/* Award badge */}
            <div className="inline-block mx-auto my-12">
              <div className="flex flex-col items-center">
                <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">PRODUCT OF THE DAY</div>
                <div className="text-2xl font-semibold">1st</div>
                <div className="flex gap-1 text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="text-yellow-400">★</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* "See it, Know it" Section - Inspired by second screenshot */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="text-sm uppercase tracking-wider text-muted-foreground mb-2">
                See the World, Understand It Naturally.
              </div>
              <h2 className="text-4xl font-bold mb-8">See it, Know it.</h2>
              
              <div className="space-y-6">
                <p className="text-xl text-muted-foreground">
                  What if seeing truly meant understanding?
                </p>
                
                <p className="text-muted-foreground">
                  We bridge the gap between curiosity and knowledge, empowering you to
                  uncover the stories, meaning, and cultural context behind everything you
                  see.
                </p>
                
                <p className="text-muted-foreground">
                  We believe understanding the world should be effortless – a natural
                  extension of your curiosity. With TrendLens AI, visual discovery becomes
                  intuitive, human, and deeply meaningful – just as it's meant to be.
                </p>
                
                <Link href="/style-analysis">
                  <Button className="mt-4">
                    Try Style Analysis
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <div className="relative z-10 shadow-xl rounded-xl overflow-hidden">
                <img 
                  src="/uploads/fashion/k4ic7205zw651.jpg" 
                  alt="Fashion Style Preview" 
                  className="w-full object-cover h-[600px]"
                />
              </div>
              
              {/* Background decoration */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5 -z-10 rounded-2xl transform translate-x-4 translate-y-4"></div>
            </div>
          </div>
        </div>
      </section>
      
      {/* "Engage and Explore" Section - Inspired by third screenshot */}
      <section className="py-16 bg-primary/10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1 relative">
              <div className="relative z-10 shadow-xl rounded-xl overflow-hidden">
                <img 
                  src="/uploads/fashion/4e904a14cfa386ffd5c63a024be76462.jpg" 
                  alt="Style Analysis Preview"
                  className="w-full object-cover h-[600px]"
                />
              </div>
              
              {/* Background decoration */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-primary/5 -z-10 rounded-2xl transform -translate-x-4 translate-y-4"></div>
            </div>
            
            <div className="order-1 md:order-2">
              <h2 className="text-4xl font-bold mb-3">Engage and Explore</h2>
              <p className="text-xl text-primary mb-8">Conversations with Style</p>
              
              <div className="space-y-6">
                <p className="text-muted-foreground">
                  Ever imagined speaking directly to an image? With our AI technology,
                  you can interact with recognized items to access information,
                  style details, and complementary pieces. Connect with fashion experts 
                  who understand your personal style and effortlessly explore a world of possibilities.
                </p>
                
                <p className="text-muted-foreground">
                  Our AI technology doesn't just see your outfit - it understands it,
                  breaking down colors, fit, pattern, and aesthetic to give you personalized
                  recommendations that enhance your unique style.
                </p>
                
                <Link href="/chat">
                  <Button className="mt-4">
                    Chat with Fashion AI
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Featured Sections */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="flex flex-col items-center justify-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-3">
              <img src="/images/logo.png" alt="TrendLens Logo" className="h-10 w-auto" />
              <h2 className="text-3xl font-bold">Discover What We Offer</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col h-full">
                  <div className="h-48 w-full mb-6 rounded-xl overflow-hidden">
                    <img 
                      src="/uploads/fashion/https___i.etsystatic.com_9511646_r_il_81e47b_1749568149_il_fullxfull.1749568149_lo33.jpg"
                      alt="Style Analysis"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-3">Style Analysis</h3>
                  <p className="text-muted-foreground mb-6 flex-grow">
                    Upload a photo and get personalized fashion analysis including color palette, 
                    fit description, and style aesthetic. Our AI helps you understand your unique style.
                  </p>
                  <Link href="/style-analysis">
                    <Button variant="outline" className="mt-auto w-full">
                      Analyze My Style
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col h-full">
                  <div className="h-48 w-full mb-6 rounded-xl overflow-hidden">
                    <img 
                      src="/uploads/fashion/clr3mwiog4u11.jpg"
                      alt="Outfit Recommendations"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-3">AI Outfit Recommendations</h3>
                  <p className="text-muted-foreground mb-6 flex-grow">
                    Get personalized outfit suggestions based on your style preferences, 
                    occasion, season, and more. Our curated collections help you look your best.
                  </p>
                  
                  <div className="mt-auto">
                    <OutfitRecommendations />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex flex-col h-full">
                  <div className="h-48 w-full mb-6 rounded-xl overflow-hidden">
                    <img 
                      src="/uploads/fashion/cua3vw9cvgn21.jpg"
                      alt="Price Tracking"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-3">Price Tracking</h3>
                  <p className="text-muted-foreground mb-6 flex-grow">
                    Track prices and get alerts for your favorite fashion items.
                    Never miss a deal on pieces that complete your wardrobe.
                  </p>
                  
                  <div className="mt-auto">
                    <div className="h-[120px] mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[
                          { date: '2024-01', price: 89 },
                          { date: '2024-02', price: 79 },
                          { date: '2024-03', price: 95 }
                        ]}>
                          <Line type="monotone" dataKey="price" stroke="currentColor" className="text-primary" />
                          <XAxis dataKey="date" />
                          <YAxis />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <Button variant="outline" className="w-full">Set Price Alert</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}