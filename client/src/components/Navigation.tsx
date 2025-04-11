import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 20;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);

  // Close mobile menu when location changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const isActive = (path: string) => location === path;

  return (
    <nav 
      className={`fixed w-full top-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/95 shadow-sm backdrop-blur-sm' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <img 
                src="/images/logo.png" 
                alt="TrendLens Logo" 
                className="h-10 w-auto" 
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center">
            <div className="flex mr-8 space-x-6">
              <Link href="/">
                <span className={`text-sm hover:text-black transition-colors ${
                  isActive('/') ? 'text-black font-medium' : 'text-gray-500'
                }`}>
                  Home
                </span>
              </Link>

              <Link href="/style-analysis">
                <span className={`text-sm hover:text-black transition-colors ${
                  isActive('/style-analysis') ? 'text-black font-medium' : 'text-gray-500'
                }`}>
                  Style Analysis
                </span>
              </Link>

              <Link href="/chat">
                <span className={`text-sm hover:text-black transition-colors ${
                  isActive('/chat') ? 'text-black font-medium' : 'text-gray-500'
                }`}>
                  AI Chat
                </span>
              </Link>
            </div>

            {/* App store badge */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-full px-4 text-xs border-gray-300">
                <Link href="/download">App Store</Link>
              </Button>
              
              <Button size="sm" className="rounded-full px-4 bg-black text-white hover:bg-gray-800 text-xs">
                <Link href="/style-analysis">Get Started</Link>
              </Button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              className="text-black"
            >
              {isMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="fixed inset-0 top-20 z-50 bg-white md:hidden">
          <div className="flex flex-col p-8 space-y-6">
            <Link href="/">
              <span className={`block text-lg py-2 ${isActive('/') ? 'text-black font-medium' : 'text-gray-500'}`}>
                Home
              </span>
            </Link>

            <Link href="/style-analysis">
              <span className={`block text-lg py-2 ${isActive('/style-analysis') ? 'text-black font-medium' : 'text-gray-500'}`}>
                Style Analysis
              </span>
            </Link>

            <Link href="/chat">
              <span className={`block text-lg py-2 ${isActive('/chat') ? 'text-black font-medium' : 'text-gray-500'}`}>
                AI Chat
              </span>
            </Link>

            <div className="pt-6 flex flex-col gap-3">
              <Button variant="outline" className="w-full rounded-full border-gray-300">
                App Store
              </Button>
              
              <Button className="w-full rounded-full bg-black text-white hover:bg-gray-800">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}