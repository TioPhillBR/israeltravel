import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import whatsappLogo from "@/assets/whatsapp-logo.png";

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
      // Remove all non-numeric characters
      let cleanNumber = companyInfo.whatsapp.replace(/\D/g, '');
      
      // Ensure number starts with country code 55
      if (!cleanNumber.startsWith('55')) {
        cleanNumber = '55' + cleanNumber;
      }
      
      if (!cleanNumber) {
        console.error("Invalid WhatsApp number");
        return;
      }
      
      const message = encodeURIComponent("Olá! Gostaria de mais informações sobre as viagens para Israel.");
      window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
    }
  };

  return (
    <TooltipProvider>
      {/* Botão WhatsApp - Lado Direito */}
      {companyInfo?.whatsapp && (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={openWhatsApp}
              className="fixed bottom-6 right-6 z-50 h-16 w-16 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 animate-[pulse_3s_ease-in-out_infinite]"
              aria-label="Contato via WhatsApp"
            >
              <img src={whatsappLogo} alt="WhatsApp" className="h-full w-full" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Fale conosco</p>
          </TooltipContent>
        </Tooltip>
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
    </TooltipProvider>
  );
};
