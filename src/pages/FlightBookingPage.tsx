import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plane, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";

const getWhatsAppLink = (phone: string) => {
  let cleanNumber = phone.replace(/\D/g, '');
  if (!cleanNumber.startsWith('55')) {
    cleanNumber = '55' + cleanNumber;
  }
  return `https://wa.me/${cleanNumber}`;
};
import { Footer } from "@/components/Footer";

const fallbackSlides = [
  {
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2000",
    title: "Passagens Aéreas",
    subtitle: "Encontre as melhores ofertas para sua viagem dos sonhos!",
  },
];

const FlightBookingPage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const { data: dbBanners } = useQuery({
    queryKey: ["banners", "passagens"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("page", "passagens")
        .eq("active", true)
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  const { data: companyInfo } = useQuery({
    queryKey: ["company-info"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_info")
        .select("whatsapp")
        .single();
      if (error) throw error;
      return data;
    },
  });

  const whatsappLink = companyInfo?.whatsapp
    ? getWhatsAppLink(companyInfo.whatsapp)
    : "https://wa.me/5511999999999";

  const heroSlides = dbBanners && dbBanners.length > 0
    ? dbBanners.map((b) => ({ image: b.image_url, title: b.title, subtitle: b.subtitle || "" }))
    : fallbackSlides;

  useEffect(() => {
    setCurrentSlide(0);
  }, [dbBanners]);

  const goToSlide = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrentSlide(index);
      setTimeout(() => setIsTransitioning(false), 700);
    },
    [isTransitioning]
  );

  const nextSlide = useCallback(() => goToSlide((currentSlide + 1) % heroSlides.length), [currentSlide, goToSlide, heroSlides.length]);
  const prevSlide = useCallback(() => goToSlide((currentSlide - 1 + heroSlides.length) % heroSlides.length), [currentSlide, goToSlide, heroSlides.length]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(nextSlide, 6000);
    return () => clearInterval(timer);
  }, [nextSlide, heroSlides.length]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Rotating Hero Banner */}
      <section className="relative h-[500px] md:h-[600px] lg:h-[700px] overflow-hidden">
        {heroSlides.map((slide, idx) => (
          <div
            key={idx}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out"
            style={{
              backgroundImage: `url(${slide.image})`,
              opacity: idx === currentSlide ? 1 : 0,
              zIndex: idx === currentSlide ? 1 : 0,
            }}
          >
            <div className="absolute inset-0 bg-black/30" />
          </div>
        ))}
        {(heroSlides[currentSlide]?.title || heroSlides[currentSlide]?.subtitle) && (
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-white px-4">
            <Plane className="h-16 w-16 mb-4" />
            {heroSlides[currentSlide]?.title && (
              <h1
                key={currentSlide}
                className="text-4xl md:text-5xl font-bold text-center mb-4 animate-fade-in whitespace-pre-line"
              >
                {heroSlides[currentSlide].title}
              </h1>
            )}
            {heroSlides[currentSlide]?.subtitle && (
              <p
                key={`sub-${currentSlide}`}
                className="text-xl md:text-2xl text-center max-w-2xl animate-fade-in"
                style={{ animationDelay: "0.15s" }}
              >
                {heroSlides[currentSlide].subtitle}
              </p>
            )}
          </div>
        )}

        {heroSlides.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/10 hover:bg-white/25 backdrop-blur-sm text-white rounded-full p-2 transition-colors"
              aria-label="Slide anterior"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/10 hover:bg-white/25 backdrop-blur-sm text-white rounded-full p-2 transition-colors"
              aria-label="Próximo slide"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-3">
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => goToSlide(idx)}
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    idx === currentSlide ? "w-8 bg-white" : "w-2.5 bg-white/50 hover:bg-white/75"
                  }`}
                  aria-label={`Ir para slide ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      <main className="container mx-auto px-4 py-12">
        {/* WhatsApp Contact Section */}
        <Card className="max-w-md mx-auto bg-primary/5">
          <CardHeader>
            <CardTitle className="text-center text-2xl">DÚVIDAS?</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <MessageCircle className="h-16 w-16 mx-auto text-primary" />
            <p className="text-muted-foreground">
              Tem dúvidas sobre passagens aéreas? Fale conosco diretamente pelo WhatsApp!
            </p>
            <Button size="lg" asChild className="w-full">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                CHAMAR NO WHATSAPP
              </a>
            </Button>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default FlightBookingPage;
