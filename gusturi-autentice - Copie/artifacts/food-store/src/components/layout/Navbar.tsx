import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, X, LogOut, User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(path: string) {
    return location === path;
  }

  const navLinks = () => {
    if (!user) return [{ href: "/", label: "Piata" }];
    if (user.role === "admin") return [
      { href: "/", label: "Piata" },
      { href: "/admin", label: "Panou Admin" },
      { href: "/admin/sellers", label: "Vanzatori" },
      { href: "/sales", label: "Vanzari" },
    ];
    if (user.role === "seller") return [
      { href: "/", label: "Piata" },
      { href: "/seller/products", label: "Produsele mele" },
      { href: "/seller/offers", label: "Oferte primite" },
      { href: "/sales", label: "Vanzarile mele" },
    ];
    return [
      { href: "/", label: "Piata" },
      { href: "/my-offers", label: "Ofertele mele" },
    ];
  };

  return (
    <nav className="sticky top-0 z-50 bg-card border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5 group">
            <ShoppingBag className="w-6 h-6 text-primary" />
            <span className="font-serif text-xl font-bold text-foreground tracking-tight">
              Gusturi Autentice
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks().map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{user.name}</span>
                  <Badge variant="outline" className="text-xs capitalize">
                    {user.role === "buyer" ? "Cumparator" : user.role === "seller" ? "Vanzator" : "Admin"}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  data-testid="button-logout"
                  className="text-muted-foreground hover:text-destructive"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" data-testid="link-login">Autentificare</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" data-testid="link-register">Inregistrare</Button>
                </Link>
              </div>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-3 space-y-1">
          {navLinks().map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <button
              onClick={() => { logout(); setMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-medium text-destructive hover:bg-accent"
            >
              Deconectare
            </button>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-accent">Autentificare</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-md text-sm font-medium text-primary hover:bg-accent">Inregistrare</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
