import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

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
      
      <main className="pt-32 pb-20 px-4">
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
            <>
              <h1 className="text-4xl md:text-5xl font-bold mb-8">{page.title}</h1>
              <div className="prose prose-lg max-w-none">
                <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                  {page.content}
                </p>
              </div>
            </>
          ) : (
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-8">Quem Somos</h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                A Israel Travel é uma agência especializada em viagens para a Terra Santa, 
                com anos de experiência em proporcionar experiências transformadoras e 
                inesquecíveis para nossos clientes.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
