import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const AboutUs = () => {
  const navigate = useNavigate();

  const { data: page } = useQuery({
    queryKey: ["page", "quem-somos"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("pages")
        .select("*")
        .eq("slug", "quem-somos")
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  return (
    <section id="quem-somos" className="py-20 px-4">
      <div className="container mx-auto max-w-5xl">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              {page?.title || "Quem Somos"}
            </h2>
            {page?.content ? (
              <div 
                className="text-lg text-muted-foreground mb-8 leading-relaxed prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: page.content }}
              />
            ) : (
              <>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  A Israel Travel é uma agência especializada em viagens para a Terra Santa, 
                  com anos de experiência em proporcionar experiências transformadoras e 
                  inesquecíveis para nossos clientes.
                </p>
                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  Nossa missão é conectar pessoas aos lugares sagrados de Israel, oferecendo 
                  roteiros cuidadosamente planejados e suporte completo em todas as etapas 
                  da jornada.
                </p>
              </>
            )}
            <Button 
              size="lg"
              onClick={() => navigate("/quem-somos")}
              className="gold-gradient"
            >
              Saiba Mais Sobre Nós
            </Button>
          </div>
          <div className="animate-fade-in" style={{ animationDelay: "200ms" }}>
            <div className="aspect-square rounded-lg overflow-hidden shadow-large">
              <img
                src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80"
                alt="Israel Travel Team"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
