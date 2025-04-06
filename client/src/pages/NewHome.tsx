import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';

export default function NewHome() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        {/* Decorative elements - colored squares */}
        <div className="absolute top-0 left-0 w-32 h-32 rounded-bl-3xl bg-blue-200 opacity-80"></div>
        <div className="absolute top-0 right-0 w-32 h-32 rounded-br-3xl bg-pink-200 opacity-80"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-tl-3xl bg-green-200 opacity-80"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 rounded-tr-3xl bg-purple-200 opacity-80"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">Seeing the Unseen</h1>
            <p className="text-xl text-blue-600 mb-10">
              Visual Intelligence: AI-Powered Fashion Analysis
            </p>
            
            <div className="flex justify-center gap-4 mb-12">
              <Button className="rounded-full px-8" asChild>
                <Link href="/style-analysis">Get Started</Link>
              </Button>
              <Button variant="outline" className="rounded-full px-8" asChild>
                <Link href="/chat">Join Beta</Link>
              </Button>
            </div>
            
            {/* Fashion inspiration grid */}
            <div className="max-w-4xl mx-auto mt-12">
              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col">
                  <div className="aspect-square rounded-xl overflow-hidden">
                    <img 
                      src="/uploads/fashion/4amycmu9zxg21.jpg" 
                      alt="Urban Style"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-center pt-2 text-sm">Urban Style</div>
                </div>
                <div className="flex flex-col">
                  <div className="aspect-square rounded-xl overflow-hidden">
                    <img 
                      src="/uploads/fashion/cua3vw9cvgn21.jpg" 
                      alt="Statement Style"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-center pt-2 text-sm">Statement Style</div>
                </div>
                <div className="flex flex-col">
                  <div className="aspect-square rounded-xl overflow-hidden">
                    <img 
                      src="/uploads/fashion/skejpips64re1.webp" 
                      alt="Modern Style"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-center pt-2 text-sm">Modern Style</div>
                </div>
              </div>
            </div>
            
            {/* Award badge */}
            <div className="my-12">
              <div className="flex flex-col items-center">
                <div className="text-xs uppercase tracking-widest text-gray-500 mb-2">PRODUCT OF THE DAY</div>
                <div className="text-2xl font-semibold mb-1">1st</div>
                <div className="flex gap-1 text-yellow-500">
                  {"★★★★★".split("").map((star, i) => (
                    <span key={i}>{star}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Feature Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16">Discover What TrendLens Offers</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature Card 1 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-60 w-full overflow-hidden">
                <img 
                  src="/uploads/fashion/https___i.etsystatic.com_9511646_r_il_81e47b_1749568149_il_fullxfull.1749568149_lo33.jpg"
                  alt="Style Analysis"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">Style Analysis</h3>
                <p className="text-gray-600 mb-4">
                  Upload a photo and get personalized fashion analysis including color palette, 
                  fit description, and style aesthetic.
                </p>
                <Link href="/style-analysis">
                  <Button variant="outline" className="w-full">Analyze My Style</Button>
                </Link>
              </div>
            </div>
            
            {/* Feature Card 2 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-60 w-full overflow-hidden">
                <img 
                  src="/uploads/fashion/clr3mwiog4u11.jpg"
                  alt="Outfit Recommendations"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">AI Outfit Recommendations</h3>
                <p className="text-gray-600 mb-4">
                  Get personalized outfit suggestions based on your style preferences, 
                  occasion, season, and more.
                </p>
                <Link href="/style-analysis">
                  <Button variant="outline" className="w-full">View Recommendations</Button>
                </Link>
              </div>
            </div>
            
            {/* Feature Card 3 */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="h-60 w-full overflow-hidden">
                <img 
                  src="/uploads/fashion/4e904a14cfa386ffd5c63a024be76462.jpg"
                  alt="Fashion AI Chat"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">Fashion AI Chat</h3>
                <p className="text-gray-600 mb-4">
                  Interact with our AI assistant to get fashion advice, find pieces that match your style,
                  and discover new trends.
                </p>
                <Link href="/chat">
                  <Button variant="outline" className="w-full">Chat with AI</Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Split Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-12 items-center">
            <div className="md:w-1/2">
              <div className="relative">
                <div className="rounded-xl overflow-hidden">
                  <img 
                    src="/uploads/fashion/k4ic7205zw651.jpg"
                    alt="Fashion Style Preview"
                    className="w-full object-cover" 
                    style={{maxHeight: "500px"}}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black opacity-30 rounded-xl"></div>
              </div>
            </div>
            <div className="md:w-1/2">
              <h2 className="text-3xl font-bold mb-6">AI-Powered Style Analysis</h2>
              <p className="text-xl text-blue-600 mb-4">Uncover the details in your style</p>
              <p className="text-gray-600 mb-6">
                Our advanced AI technology analyzes your fashion photos to identify colors, patterns, 
                fit, and aesthetic. Get personalized insights and recommendations that help you 
                understand and enhance your unique style.
              </p>
              <Link href="/style-analysis">
                <Button>Try It Now</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}