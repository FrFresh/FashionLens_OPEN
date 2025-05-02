import { Switch, Route, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import Navigation from "@/components/Navigation";
import NewHome from "@/pages/NewHome";
import Home from "@/pages/Home";
import Chat from "@/pages/Chat";
import SizeGuide from "@/pages/SizeGuide";
import StyleAnalysis from "@/pages/StyleAnalysis";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

// Component to handle scrolling to top on route change
function ScrollToTop() {
  const [location] = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={NewHome} />
      <Route path="/products" component={Home} />
      <Route path="/chat" component={Chat} />
      <Route path="/size-guide" component={SizeGuide} />
      <Route path="/style-analysis" component={StyleAnalysis} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background antialiased">
        <ScrollToTop />
        <Navigation />
        
        {/* Removed container class to allow full-width layouts */}
        <main>
          <Router />
        </main>
        
        {/* Simple footer */}
        <footer className="bg-muted/30 py-12">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <img src="/images/logo.png" alt="TrendLens Logo" className="h-8 w-auto" />
                </div>
                <p className="text-muted-foreground text-sm max-w-xs">
                  AI-powered fashion analysis and personalized recommendations
                  for your unique style journey.
                </p>
              </div>
              
              <div>
                <h4 className="font-medium mb-4">Features</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>Style Analysis</li>
                  <li>AI Chat Assistant</li>
                  <li>Size Guide</li>
                  <li>Price Tracking</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium mb-4">Contact</h4>
                <p className="text-sm text-muted-foreground">support@trendlens.ai</p>
              </div>
            </div>
            
            <div className="border-t mt-12 pt-6 text-sm text-muted-foreground">
              <p>© {new Date().getFullYear()} TrendLens. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
      
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;