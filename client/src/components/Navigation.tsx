import { Link, useLocation } from "wouter";
import { Home, MessageSquare, Ruler, Camera, Menu, X } from "lucide-react";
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
        scrolled ? 'bg-white/90 shadow-sm backdrop-blur-sm' : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center gap-2 font-bold text-2xl cursor-pointer">
              <span className="font-serif italic">TrendLens</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/">
              <span className={`text-sm font-medium hover:text-primary transition-colors ${
                isActive('/') ? 'text-primary' : 'text-muted-foreground'
              }`}>
                Home
              </span>
            </Link>

            <Link href="/style-analysis">
              <span className={`text-sm font-medium hover:text-primary transition-colors ${
                isActive('/style-analysis') ? 'text-primary' : 'text-muted-foreground'
              }`}>
                Style Analysis
              </span>
            </Link>

            <Link href="/chat">
              <span className={`text-sm font-medium hover:text-primary transition-colors ${
                isActive('/chat') ? 'text-primary' : 'text-muted-foreground'
              }`}>
                AI Chat
              </span>
            </Link>

            <Link href="/size-guide">
              <span className={`text-sm font-medium hover:text-primary transition-colors ${
                isActive('/size-guide') ? 'text-primary' : 'text-muted-foreground'
              }`}>
                Size Guide
              </span>
            </Link>

            <Button size="sm" className="rounded-full px-4 ml-4">
              Get Started
            </Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="fixed inset-0 top-20 z-50 bg-background md:hidden">
          <div className="flex flex-col p-6 space-y-6">
            <Link href="/">
              <span className="flex items-center gap-2 text-base font-medium py-2 border-b">
                <Home className="h-5 w-5" />
                <span>Home</span>
              </span>
            </Link>

            <Link href="/style-analysis">
              <span className="flex items-center gap-2 text-base font-medium py-2 border-b">
                <Camera className="h-5 w-5" />
                <span>Style Analysis</span>
              </span>
            </Link>

            <Link href="/chat">
              <span className="flex items-center gap-2 text-base font-medium py-2 border-b">
                <MessageSquare className="h-5 w-5" />
                <span>AI Chat</span>
              </span>
            </Link>

            <Link href="/size-guide">
              <span className="flex items-center gap-2 text-base font-medium py-2 border-b">
                <Ruler className="h-5 w-5" />
                <span>Size Guide</span>
              </span>
            </Link>

            <Button className="w-full rounded-full mt-4">
              Get Started
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}