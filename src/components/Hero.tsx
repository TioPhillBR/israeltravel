import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-jerusalem.jpg";
import { ArrowRight } from "lucide-react";

export const Hero = () => {
  const scrollToGroups = () => {
    const groupsSection = document.getElementById("grupos");
    groupsSection?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
      </div>
      
      <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto animate-fade-in">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
          Sua jornada inesquecível<br />começa aqui
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto">
          Descubra a Terra Santa com roteiros exclusivos e experiências transformadoras
        </p>
        <Button 
          size="lg"
          onClick={scrollToGroups}
          className="hero-gradient text-white border-0 hover:shadow-glow transition-smooth text-lg px-8 py-6 group"
        >
          Ver Próximos Grupos
          <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </section>
  );
};
