import { Link } from "wouter";
import { Home, MessageSquare, Ruler, Camera } from "lucide-react";

export default function Navigation() {
  return (
    <nav className="border-b bg-white/80 backdrop-blur-sm fixed w-full top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/">
            <span className="flex items-center gap-2 font-semibold text-lg text-primary">
              <span>TrendLens</span>
            </span>
          </Link>

          <div className="flex items-center gap-6">
            <Link href="/">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Home className="h-4 w-4" />
                <span>Home</span>
              </span>
            </Link>

            <Link href="/style-analysis">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Camera className="h-4 w-4" />
                <span>Style Analysis</span>
              </span>
            </Link>

            <Link href="/chat">
              <span className="flex items-center gap-2 text-sm font-medium">
                <MessageSquare className="h-4 w-4" />
                <span>Style Chat</span>
              </span>
            </Link>

            <Link href="/size-guide">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Ruler className="h-4 w-4" />
                <span>Size Guide</span>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}