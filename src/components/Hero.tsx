import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import heroJerusalem from "@/assets/hero-jerusalem.jpg";

const fallbackSlides = [
  {
    image: heroJerusalem,
    title: "Sua jornada inesquecível\ncomeça aqui",
    subtitle: "Descubra a Terra Santa com roteiros exclusivos e experiências transformadoras",
  },
];

export const Hero = () => {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const { data: dbBanners } = useQuery({
    queryKey: ["banners", "home"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("page", "home")
        .eq("active", true)
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const slides = dbBanners && dbBanners.length > 0
    ? dbBanners.map((b) => ({ image: b.image_url, title: b.title, subtitle: b.subtitle || "" }))
    : fallbackSlides;

  // Reset current when slides change
  useEffect(() => {
    setCurrent(0);
  }, [dbBanners]);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrent(index);
      setTimeout(() => setIsTransitioning(false), 700);
    },
    [isTransitioning]
  );

  const next = useCallback(() => goTo((current + 1) % slides.length), [current, goTo, slides.length]);
  const prev = useCallback(() => goTo((current - 1 + slides.length) % slides.length), [current, goTo, slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  const scrollToGroups = () => {
    document.getElementById("grupos")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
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

      <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
        <h1
          key={current}
          className="text-5xl md:text-7xl font-bold mb-6 tracking-tight animate-fade-in whitespace-pre-line"
        >
          {slides[current]?.title}
        </h1>
        <p
          key={`sub-${current}`}
          className="text-xl md:text-2xl mb-8 text-white/90 max-w-2xl mx-auto animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          {slides[current]?.subtitle}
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

      {slides.length > 1 && (
        <>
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
        </>
      )}
    </section>
  );
};
