import { Link, useLocation } from "wouter";
import { useUser, useLogout } from "@/hooks/use-auth";
import logoImg from "@assets/IMG_1029-removebg-preview_1772919498015.png";
import { Button } from "./ui";
import { Coins, LogOut, LayoutDashboard, User as UserIcon, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "./ui";

export function Layout({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useUser();
  const logout = useLogout();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/media", label: "Media" },
    { href: "/products", label: "Products" },
    { href: "/other", label: "Other" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-3 group">
              <img 
                src={logoImg} 
                alt="Pronto Studio Logo" 
                className="h-12 w-12 object-contain group-hover:scale-105 transition-transform"
              />
              <span className="font-display font-bold text-xl tracking-wide hidden sm:block">
                PRONTO <span className="text-primary">STUDIO</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    location === link.href ? "text-primary" : "text-white/70"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-4">
              {isLoading ? (
                <div className="w-20 h-10 rounded-xl bg-white/5 animate-pulse" />
              ) : user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary font-medium">
                    <Coins className="w-4 h-4" />
                    {user.balance} Credits
                  </div>
                  
                  {user.isAdmin && (
                    <Link href="/admin" className="text-white/70 hover:text-primary transition-colors">
                      <LayoutDashboard className="w-5 h-5" />
                    </Link>
                  )}
                  
                  <Link href="/profile" className="text-white/70 hover:text-white transition-colors">
                    <UserIcon className="w-5 h-5" />
                  </Link>

                  <button 
                    onClick={() => logout.mutate()}
                    className="text-white/70 hover:text-destructive transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link href="/auth" className="block">
                  <Button variant="primary">Login / Register</Button>
                </Link>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              className="md:hidden text-white p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/5 bg-background/95 backdrop-blur-xl">
            <div className="px-4 py-4 space-y-4 flex flex-col">
              {navLinks.map((link) => (
                <Link 
                  key={link.href} 
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-white/80 hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
              <div className="h-px w-full bg-white/10 my-2" />
              {user ? (
                <>
                  <div className="text-primary font-medium flex items-center gap-2">
                    <Coins className="w-4 h-4" /> {user.balance} Credits
                  </div>
                  <Link href="/profile" onClick={() => setMobileMenuOpen(false)} className="text-white/80">Profile & Orders</Link>
                  {user.isAdmin && (
                    <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="text-white/80">Admin Dashboard</Link>
                  )}
                  <button onClick={() => logout.mutate()} className="text-destructive text-left">Logout</button>
                </>
              ) : (
                <Link href="/auth" onClick={() => setMobileMenuOpen(false)} className="block">
                  <Button className="w-full">Login</Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="border-t border-white/5 bg-background/50 py-12 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3 opacity-50">
            <img src={logoImg} alt="Pronto Studio Logo" className="h-8 w-8 grayscale" />
            <span className="font-display font-semibold">Pronto Studio &copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-6 text-sm text-white/40">
            <Link href="/other" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/other" className="hover:text-white transition-colors">Privacy Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
