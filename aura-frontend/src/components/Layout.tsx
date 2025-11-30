import { Link, useLocation } from "react-router-dom";
import { Wallet, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center animate-pulse-glow">
                <Zap className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold glow-text">Masumi</span>
            </Link>

            {/* Nav Links */}
            <div className="flex items-center gap-1">
              <Link to="/user-node">
                <Button
                  variant={location.pathname === "/user-node" ? "default" : "ghost"}
                  className="relative"
                >
                  User Node
                  {location.pathname === "/user-node" && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary glow-border" />
                  )}
                </Button>
              </Link>
              <Link to="/marketer">
                <Button
                  variant={location.pathname === "/marketer" ? "default" : "ghost"}
                  className="relative"
                >
                  Marketer Hub
                  {location.pathname === "/marketer" && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary glow-border" />
                  )}
                </Button>
              </Link>
            </div>

            {/* Connect Wallet */}
            <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
              <Wallet className="w-4 h-4" />
              Connect Wallet
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
};
