import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import heroImage from "@/assets/hero-jerusalem.jpg";

const AboutPage = () => {
  const navigate = useNavigate();

  const { data: page, isLoading } = useQuery({
    queryKey: ["page", "quem-somos"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("pages")
        .select("*")
        .eq("slug", "quem-somos")
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Banner */}
      <section className="relative h-[50vh] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/60" />
        </div>
        
        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto animate-fade-in">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            {page?.title || "Quem Somos"}
          </h1>
        </div>
      </section>

      <main className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-8"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>

          {isLoading ? (
            <p className="text-center">Carregando...</p>
          ) : page ? (
            <div 
              className="prose prose-lg max-w-none text-lg text-muted-foreground leading-relaxed"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          ) : (
            <div className="text-center">
              <p className="text-lg text-muted-foreground leading-relaxed">
                A Israel Travel é uma agência especializada em viagens para a Terra Santa, 
                com anos de experiência em proporcionar experiências transformadoras e 
                inesquecíveis para nossos clientes.
              </p>
            </div>
          )}

          {/* Contact Information */}
          <div className="mt-16 bg-secondary/30 rounded-lg p-8">
            <h2 className="text-3xl font-bold mb-6 text-center">Entre em Contato</h2>
            <p className="text-center text-muted-foreground mb-8">
              Tem dúvidas ou quer saber mais? Fale conosco!
            </p>
            <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <a 
                href="mailto:contato@israeltravel.com" 
                className="flex items-center gap-3 p-4 bg-card rounded-lg hover:bg-accent transition-colors"
              >
                <Mail className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-semibold">Email</p>
                  <p className="text-sm text-muted-foreground">contato@israeltravel.com</p>
                </div>
              </a>
              <a 
                href="https://wa.me/5511999999999" 
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-card rounded-lg hover:bg-accent transition-colors"
              >
                <Phone className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-semibold">WhatsApp</p>
                  <p className="text-sm text-muted-foreground">(11) 99999-9999</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
