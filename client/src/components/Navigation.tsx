import { Link } from "wouter";
import { Home, MessageSquare, Ruler } from "lucide-react";

export default function Navigation() {
  return (
    <nav className="border-b bg-white/80 backdrop-blur-sm fixed w-full top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <a className="flex items-center gap-2 font-semibold text-lg text-primary">
              <span>TrendLens</span>
            </a>
          </Link>
          
          <div className="flex items-center gap-6">
            <Link href="/">
              <a className="flex items-center gap-2 text-sm font-medium">
                <Home className="h-4 w-4" />
                <span>Home</span>
              </a>
            </Link>
            
            <Link href="/chat">
              <a className="flex items-center gap-2 text-sm font-medium">
                <MessageSquare className="h-4 w-4" />
                <span>Style Chat</span>
              </a>
            </Link>
            
            <Link href="/size-guide">
              <a className="flex items-center gap-2 text-sm font-medium">
                <Ruler className="h-4 w-4" />
                <span>Size Guide</span>
              </a>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
