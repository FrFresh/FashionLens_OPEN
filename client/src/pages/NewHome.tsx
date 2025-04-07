import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';

export default function NewHome() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Matching the reference design */}
      <section className="relative min-h-screen overflow-hidden pt-32 pb-24">
        {/* Decorative elements using gradients instead of images */}
        <div className="absolute top-20 left-0 w-20 h-40 rounded-md overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 opacity-60"></div>
        </div>
        
        <div className="absolute top-20 right-10 w-24 h-24 rounded-md overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-red-400 to-purple-600 opacity-70"></div>
        </div>
        
        <div className="absolute bottom-20 left-0 w-20 h-20 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-r from-blue-400 to-pink-400"></div>
        </div>
        
        <div className="absolute bottom-0 right-10 w-24 h-24 rounded-md overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-purple-300 to-pink-300 opacity-80"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-6xl md:text-7xl font-bold mb-4 tracking-tight">Seeing the Unseen</h1>
            <p className="text-xl text-blue-600 mb-10">
              Visual Intelligence: AI-Powered Visual Search
            </p>
            
            <div className="flex justify-center gap-3 mb-16">
              <Button className="rounded-full px-8 py-2 bg-black text-white hover:bg-gray-800" asChild>
                <a href="#" className="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-8 6-12.22A4.91 4.91 0 0 0 17 5c-2.22 0-4 1.44-5 2-1-.56-2.78-2-5-2a4.9 4.9 0 0 0-5 4.78C2 14 5 22 8 22c1.25 0 2.5-1.06 4-1.06Z"/><path d="M10 2c1 .5 2 2 2 5"/></svg>
                  <span>Get iOS</span>
                </a>
              </Button>
              
              <Button variant="outline" className="rounded-full px-8 py-2 border-gray-300" asChild>
                <a href="#">Join Beta</a>
              </Button>
              
              <Button variant="ghost" className="rounded-full w-10 h-10 p-2 flex items-center justify-center border border-gray-300 bg-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
              </Button>
            </div>
          </div>
          
          {/* Award badge - exactly like in the reference */}
          <div className="my-16">
            <div className="flex flex-col items-center">
              <div className="text-xs uppercase tracking-widest text-gray-600 mb-2">Product of the day</div>
              <div className="flex items-center gap-1 mb-1">
                <span className="text-2xl font-semibold">1st</span>
                <div className="w-6 h-6">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" className="w-full h-full text-gray-400">
                    <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
              <div className="flex gap-1 text-yellow-500">
                {"★★★★★".split("").map((star, i) => (
                  <span key={i}>{star}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Following the reference design, keeping it extremely minimal */}
      <section className="py-20 relative overflow-hidden">
        {/* Device frame mockup replaced with a simple content area */}
        <div className="mx-auto mt-20 mb-40 max-w-xl relative px-4">
          <div className="w-full h-[400px] rounded-3xl shadow-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
            <div className="text-center px-8">
              <h3 className="text-2xl font-medium mb-3">AI Visual Style Analysis</h3>
              <p className="text-gray-600 mb-6">
                Discover your unique fashion profile with our advanced computer vision technology
              </p>
              <Button variant="outline" className="rounded-full border-gray-300">
                <Link href="/style-analysis">Try Now</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}