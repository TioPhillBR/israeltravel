import { useState, useEffect } from "react";
import { MessageCircle, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const FloatingButtons = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { data: companyInfo } = useQuery({
    queryKey: ["company-info-floating"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("company_info")
        .select("whatsapp")
        .single();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const openWhatsApp = () => {
    if (companyInfo?.whatsapp) {
      // Remove all non-numeric characters and ensure the number is properly formatted
      let cleanNumber = companyInfo.whatsapp.replace(/\D/g, '');
      
      // If number doesn't start with country code, it's invalid
      if (!cleanNumber) {
        console.error("Invalid WhatsApp number");
        return;
      }
      
      const message = encodeURIComponent("Olá! Gostaria de mais informações sobre as viagens para Israel.");
      window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
    }
  };

  return (
    <>
      {/* Botão WhatsApp - Lado Direito */}
      {companyInfo?.whatsapp && (
        <Button
          onClick={openWhatsApp}
          size="lg"
          className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 bg-[#25D366] hover:bg-[#20BA5A] text-white"
          aria-label="Contato via WhatsApp"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Botão Voltar ao Topo - Lado Esquerdo */}
      {showScrollTop && (
        <Button
          onClick={scrollToTop}
          size="lg"
          variant="secondary"
          className="fixed bottom-6 left-6 z-50 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
          aria-label="Voltar ao topo"
        >
          <ArrowUp className="h-6 w-6" />
        </Button>
      )}
    </>
  );
};
