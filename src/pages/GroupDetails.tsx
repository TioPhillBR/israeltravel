import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, DollarSign, MapPin, Users, Clock, Check } from "lucide-react";

const GroupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: group, isLoading } = useQuery({
    queryKey: ["travel-group", id],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("travel_groups")
        .select("*")
        .eq("id", id)
        .single();
      
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <p>Grupo não encontrado</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Voltar para a página inicial
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="mb-8"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>

          {group.image_url && (
            <div className="aspect-video rounded-lg overflow-hidden mb-8 shadow-large">
              <img
                src={group.image_url}
                alt={group.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <h1 className="text-4xl md:text-5xl font-bold">{group.title}</h1>
            <Badge variant={group.status === "open" ? "default" : "secondary"}>
              {group.status === "open" ? "Vagas Abertas" : "Esgotado"}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-6 mb-8 text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>{group.year}</span>
            </div>
            {group.price && (
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                <span className="text-2xl font-bold text-primary">
                  R$ {group.price.toLocaleString("pt-BR")}
                </span>
              </div>
            )}
          </div>

          {group.description && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Sobre a Viagem</h2>
              <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                {group.description}
              </p>
            </div>
          )}

          {group.itinerary && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Roteiro</h2>
              <div className="bg-secondary/30 rounded-lg p-6">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {group.itinerary}
                </p>
              </div>
            </div>
          )}

          <Separator className="my-12" />

          {/* O que está incluído */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">O que está incluído</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Hospedagem</h3>
                      <p className="text-sm text-muted-foreground">Hotéis confortáveis e bem localizados</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Transporte</h3>
                      <p className="text-sm text-muted-foreground">Ônibus climatizado durante toda a viagem</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Guia Especializado</h3>
                      <p className="text-sm text-muted-foreground">Acompanhamento com guia brasileiro experiente</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold mb-1">Seguro Viagem</h3>
                      <p className="text-sm text-muted-foreground">Cobertura completa durante toda a viagem</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <Separator className="my-12" />

          {/* Informações Importantes */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Informações Importantes</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <Clock className="h-6 w-6 text-primary flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Duração</h3>
                  <p className="text-sm text-muted-foreground">10 dias / 9 noites</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="h-6 w-6 text-primary flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Grupo</h3>
                  <p className="text-sm text-muted-foreground">Máximo 45 pessoas</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-6 w-6 text-primary flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Destinos</h3>
                  <p className="text-sm text-muted-foreground">Jerusalém, Tel Aviv, Galileia e mais</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-12">
            <Button
              size="lg"
              className="hero-gradient"
              onClick={() => {
                const element = document.getElementById("contato");
                if (element) {
                  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
                } else {
                  navigate("/#contato");
                }
              }}
            >
              Quero Participar
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                const whatsappNumber = "5511990063468";
                const message = encodeURIComponent(`Olá! Gostaria de mais informações sobre ${group.title}`);
                window.open(`https://wa.me/${whatsappNumber}?text=${message}`, "_blank");
              }}
            >
              Falar no WhatsApp
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default GroupDetails;
