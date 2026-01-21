import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import logo from "@/assets/logo.avif";
import { Button } from "@/components/ui/button";
import { Menu, X, LogIn, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const { user, isAdmin, signOut } = useAuth();

  // Check if there are testimonials
  const { data: hasTestimonials } = useQuery({
    queryKey: ["testimonials-count"],
    queryFn: async () => {
      const { count } = await supabase
        .from("testimonials")
        .select("*", { count: "exact", head: true });
      return (count ?? 0) > 0;
    },
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setIsMobileMenuOpen(false);
  };

  const navigateToSection = (path: string, sectionId?: string) => {
    if (sectionId) {
      window.location.href = `${path}#${sectionId}`;
    } else {
      window.location.href = path;
    }
  };

  const shouldShowSolidBg = isScrolled || !isHomePage;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        shouldShowSolidBg
          ? "bg-background/95 backdrop-blur-sm shadow-soft"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <img
            src={logo}
            alt="Israel Travel"
            className="h-12 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {isHomePage ? (
              <>
                <button
                  onClick={() => scrollToSection("grupos")}
                  className={`transition-colors ${
                    shouldShowSolidBg ? "text-foreground" : "text-white"
                  } hover:text-primary`}
                >
                  Grupos
                </button>
                <button
                  onClick={() => scrollToSection("galeria")}
                  className={`transition-colors ${
                    shouldShowSolidBg ? "text-foreground" : "text-white"
                  } hover:text-primary`}
                >
                  Galeria
                </button>
                {hasTestimonials && (
                  <button
                    onClick={() => scrollToSection("depoimentos")}
                    className={`transition-colors ${
                      shouldShowSolidBg ? "text-foreground" : "text-white"
                    } hover:text-primary`}
                  >
                    Depoimentos
                  </button>
                )}
                <button
                  onClick={() => scrollToSection("quem-somos")}
                  className={`transition-colors ${
                    shouldShowSolidBg ? "text-foreground" : "text-white"
                  } hover:text-primary`}
                >
                  Quem Somos
                </button>
                <button
                  onClick={() => scrollToSection("faq")}
                  className={`transition-colors ${
                    shouldShowSolidBg ? "text-foreground" : "text-white"
                  } hover:text-primary`}
                >
                  FAQ
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className={`transition-colors ${
                    shouldShowSolidBg ? "text-foreground" : "text-white"
                  } hover:text-primary`}
                >
                  Início
                </Link>
                <Link
                  to="/galeria"
                  className={`transition-colors ${
                    shouldShowSolidBg ? "text-foreground" : "text-white"
                  } hover:text-primary`}
                >
                  Galeria
                </Link>
                <Link
                  to="/quem-somos"
                  className={`transition-colors ${
                    shouldShowSolidBg ? "text-foreground" : "text-white"
                  } hover:text-primary`}
                >
                  Quem Somos
                </Link>
              </>
            )}
            <Link
              to="/tour-virtual"
              className={`transition-colors ${
                shouldShowSolidBg ? "text-foreground" : "text-white"
              } hover:text-primary`}
            >
              Tour Virtual
            </Link>
            <Link
              to="/passagens-aereas"
              className={`transition-colors ${
                shouldShowSolidBg ? "text-foreground" : "text-white"
              } hover:text-primary`}
            >
              Passagens Aéreas
            </Link>
            
            {user ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className={`transition-colors ${
                      shouldShowSolidBg ? "text-foreground" : "text-white"
                    } hover:text-primary`}
                  >
                    Admin
                  </Link>
                )}
                <Button
                  onClick={() => signOut()}
                  variant={shouldShowSolidBg ? "ghost" : "secondary"}
                  size="sm"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </Button>
              </>
            ) : (
              <Link to="/auth">
                <Button
                  variant={shouldShowSolidBg ? "default" : "secondary"}
                  size="sm"
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  Entrar
                </Button>
              </Link>
            )}
            
            <Button
              onClick={() => isHomePage ? scrollToSection("contato") : window.location.href = "/#contato"}
              variant={shouldShowSolidBg ? "default" : "secondary"}
            >
              Contato
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className={shouldShowSolidBg ? "text-foreground" : "text-white"} />
            ) : (
              <Menu className={shouldShowSolidBg ? "text-foreground" : "text-white"} />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 bg-background/95 backdrop-blur-sm">
            <div className="flex flex-col gap-4">
              {isHomePage ? (
                <>
                  <button
                    onClick={() => scrollToSection("grupos")}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                  >
                    Grupos
                  </button>
                  <button
                    onClick={() => scrollToSection("galeria")}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                  >
                    Galeria
                  </button>
                  {hasTestimonials && (
                    <button
                      onClick={() => scrollToSection("depoimentos")}
                      className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                    >
                      Depoimentos
                    </button>
                  )}
                  <button
                    onClick={() => scrollToSection("quem-somos")}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                  >
                    Quem Somos
                  </button>
                  <button
                    onClick={() => scrollToSection("faq")}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                  >
                    FAQ
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                  >
                    Início
                  </Link>
                  <Link
                    to="/galeria"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                  >
                    Galeria
                  </Link>
                  <Link
                    to="/quem-somos"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                  >
                    Quem Somos
                  </Link>
                </>
              )}
              <Link
                to="/tour-virtual"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-left px-4 py-2 hover:bg-secondary transition-colors"
              >
                Tour Virtual
              </Link>
              
              {user ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-left px-4 py-2 hover:bg-secondary transition-colors"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      signOut();
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-left px-4 py-2 hover:bg-secondary transition-colors w-full flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    Sair
                  </button>
                </>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-left px-4 py-2 hover:bg-secondary transition-colors flex items-center gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  Entrar
                </Link>
              )}
              
              <Button
                onClick={() => {
                  if (isHomePage) {
                    scrollToSection("contato");
                  } else {
                    window.location.href = "/#contato";
                  }
                }}
                className="mx-4"
              >
                Contato
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};
