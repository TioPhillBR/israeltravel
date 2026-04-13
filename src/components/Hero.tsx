import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import heroJerusalem from "@/assets/hero-jerusalem.jpg";
import heroDeadSea from "@/assets/hero-dead-sea.jpg";
import heroGalilee from "@/assets/hero-galilee.jpg";

const slides = [
  {
    image: heroJerusalem,
    title: "Sua jornada inesquecível\ncomeça aqui",
    subtitle: "Descubra a Terra Santa com roteiros exclusivos e experiências transformadoras",
  },
  {
    image: heroDeadSea,
    title: "Paisagens que ficam\nna memória",
    subtitle: "Do Mar Morto às fortalezas de Massada — viva destinos únicos no coração do deserto",
  },
  {
    image: heroGalilee,
    title: "Navegue pela história\ne pela fé",
    subtitle: "O Mar da Galileia e seus arredores esperam por você com momentos de paz e reflexão",
  },
];

export const Hero = () => {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrent(index);
      setTimeout(() => setIsTransitioning(false), 700);
    },
    [isTransitioning]
  );

  const next = useCallback(() => goTo((current + 1) % slides.length), [current, goTo]);
  const prev = useCallback(() => goTo((current - 1 + slides.length) % slides.length), [current, goTo]);

  useEffect(() => {
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next]);

  const scrollToGroups = () => {
    document.getElementById("grupos")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Slides */}
      {slides.map((slide, idx) => (
        <div
          key={idx}
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out"
          style={{
            backgroundImage: `url(${slide.image})`,
            opacity: idx === current ? 1 : 0,
            zIndex: idx === current ? 1 : 0,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
        <h1
          key={current}
          className="text-5xl md:text-7xl font-bold mb-6 tracking-tight animate-fade-in whitespace-pre-line"
        >
          {slides[current].title}
        </h1>
        <p
          key={`sub-${current}`}
          className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          {slides[current].subtitle}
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

      {/* Navigation arrows */}
      <button
        onClick={prev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/10 hover:bg-white/25 backdrop-blur-sm text-white rounded-full p-2 transition-colors"
        aria-label="Slide anterior"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={next}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/10 hover:bg-white/25 backdrop-blur-sm text-white rounded-full p-2 transition-colors"
        aria-label="Próximo slide"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => goTo(idx)}
            className={`h-2.5 rounded-full transition-all duration-500 ${
              idx === current ? "w-8 bg-white" : "w-2.5 bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Ir para slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
};
