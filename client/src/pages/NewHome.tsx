import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';

export default function NewHome() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative py-24 overflow-hidden">
        {/* Decorative floating elements */}
        <div className="absolute top-0 left-0 w-24 h-24">
          <img 
            src="/uploads/fashion/4e904a14cfa386ffd5c63a024be76462.jpg" 
            alt="Decorative element" 
            className="w-full h-full object-cover grayscale opacity-80"
          />
        </div>
        
        <div className="absolute top-10 right-10 w-32 h-32 rounded-md overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-red-400 to-purple-600 opacity-70"></div>
        </div>
        
        <div className="absolute bottom-20 left-10 w-24 h-24 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-r from-blue-400 to-pink-400"></div>
        </div>
        
        <div className="absolute bottom-20 right-0 w-32 h-32 overflow-hidden">
          <img 
            src="/uploads/fashion/cua3vw9cvgn21.jpg" 
            alt="Decorative element" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-6xl md:text-7xl font-bold mb-6 tracking-tight">Seeing the Unseen</h1>
            <p className="text-xl text-blue-600 mb-10">
              Visual Intelligence: AI-Powered Fashion Analysis
            </p>
            
            <div className="flex justify-center gap-2 mb-12">
              <Button className="rounded-full px-8 bg-black text-white hover:bg-gray-800" asChild>
                <Link href="/style-analysis">Get Started</Link>
              </Button>
              <Button variant="outline" className="rounded-full px-8 border-gray-300" asChild>
                <Link href="/chat">Join Beta</Link>
              </Button>
              <Button variant="ghost" className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
              </Button>
            </div>
            
            {/* Award badge */}
            <div className="my-16">
              <div className="flex flex-col items-center">
                <div className="text-xs uppercase tracking-widest text-gray-500 mb-2">Product of the day</div>
                <div className="text-2xl font-semibold mb-1 flex items-center">
                  <span className="mr-2">1st</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
                </div>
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
      
      {/* Feature Section - Minimalist Style */}
      <section className="py-28">
        <div className="container mx-auto px-6">
          {/* Floating Image */}
          <div className="relative">
            <div className="w-full max-w-6xl mx-auto">
              <img 
                src="/uploads/fashion/k4ic7205zw651.jpg"
                alt="Fashion style showcase"
                className="w-full h-auto rounded-lg shadow-lg object-cover"
                style={{maxHeight: "600px"}}
              />
              
              <div className="absolute -bottom-10 -right-10 w-40 h-40 rounded overflow-hidden shadow-lg hidden md:block">
                <img 
                  src="/uploads/fashion/cua3vw9cvgn21.jpg"
                  alt="Fashion detail"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
          
          {/* Feature Grid */}
          <div className="mt-32 grid grid-cols-1 lg:grid-cols-3 gap-16">
            {/* Feature 1 */}
            <div className="space-y-4">
              <div className="w-12 h-12 flex items-center justify-center bg-black text-white rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              </div>
              <h3 className="text-xl font-semibold">Style Analysis</h3>
              <p className="text-gray-600">
                Upload a photo and get personalized fashion analysis including color palette, 
                fit description, and style aesthetic.
              </p>
              <Link href="/style-analysis" className="text-blue-600 hover:underline flex items-center">
                <span>Analyze My Style</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </Link>
            </div>
            
            {/* Feature 2 */}
            <div className="space-y-4">
              <div className="w-12 h-12 flex items-center justify-center bg-black text-white rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
              </div>
              <h3 className="text-xl font-semibold">AI Outfit Recommendations</h3>
              <p className="text-gray-600">
                Get personalized outfit suggestions based on your style preferences, 
                occasion, season, and more.
              </p>
              <Link href="/style-analysis" className="text-blue-600 hover:underline flex items-center">
                <span>View Recommendations</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </Link>
            </div>
            
            {/* Feature 3 */}
            <div className="space-y-4">
              <div className="w-12 h-12 flex items-center justify-center bg-black text-white rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><path d="M4 12h16"/><path d="M12 4v16"/></svg>
              </div>
              <h3 className="text-xl font-semibold">Fashion AI Chat</h3>
              <p className="text-gray-600">
                Interact with our AI assistant to get fashion advice, find pieces that match your style,
                and discover new trends.
              </p>
              <Link href="/chat" className="text-blue-600 hover:underline flex items-center">
                <span>Chat with AI</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-1"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* Final Call to Action */}
      <section className="py-32 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-gradient-to-r from-blue-100 to-blue-200 opacity-60"></div>
        <div className="absolute top-20 -right-10 w-40 h-40 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 opacity-60"></div>
        
        <div className="container mx-auto px-6 relative">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">Discover Your Personal Style with AI</h2>
            <p className="text-xl text-gray-600 mb-8">
              Our AI-powered platform analyzes your fashion photos to deliver personalized insights and style recommendations.
            </p>
            <div className="flex justify-center gap-4">
              <Button className="rounded-full px-10 py-6 bg-black text-white hover:bg-gray-800" asChild>
                <Link href="/style-analysis">Get Started</Link>
              </Button>
              <Button variant="outline" className="rounded-full px-10 py-6 border-gray-300" asChild>
                <Link href="/chat">Chat with AI</Link>
              </Button>
            </div>
          </div>
          
          {/* App Store badge */}
          <div className="flex justify-center mt-20">
            <div className="flex items-center px-4 py-2 bg-black text-white rounded-lg gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/></svg>
              <div>
                <div className="text-xs">Download on the</div>
                <div className="text-lg font-semibold">App Store</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}