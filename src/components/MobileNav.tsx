import { Home, Users, Image, Info, Mail, Plane } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const MobileNav = () => {
  const navigate = useNavigate();
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t z-50 shadow-lg">
      <div className="flex justify-around items-center h-16 px-2">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex flex-col items-center gap-1 px-3 py-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <Home className="h-5 w-5" />
          <span className="text-xs">Início</span>
        </button>
        
        <button
          onClick={() => scrollToSection("grupos")}
          className="flex flex-col items-center gap-1 px-3 py-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <Users className="h-5 w-5" />
          <span className="text-xs">Grupos</span>
        </button>
        
        <button
          onClick={() => scrollToSection("galeria")}
          className="flex flex-col items-center gap-1 px-3 py-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <Image className="h-5 w-5" />
          <span className="text-xs">Galeria</span>
        </button>
        
        <button
          onClick={() => scrollToSection("quem-somos")}
          className="flex flex-col items-center gap-1 px-3 py-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <Info className="h-5 w-5" />
          <span className="text-xs">Sobre</span>
        </button>
        
        <button
          onClick={() => navigate("/passagens-aereas")}
          className="flex flex-col items-center gap-1 px-3 py-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <Plane className="h-5 w-5" />
          <span className="text-xs">Passagens</span>
        </button>
        
        <button
          onClick={() => scrollToSection("contato")}
          className="flex flex-col items-center gap-1 px-3 py-2 text-muted-foreground hover:text-primary transition-colors"
        >
          <Mail className="h-5 w-5" />
          <span className="text-xs">Contato</span>
        </button>
      </div>
    </nav>
  );
};
