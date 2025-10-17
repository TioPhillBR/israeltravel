import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const TravelGroups = () => {
  const navigate = useNavigate();
  
  const { data: groups, isLoading } = useQuery({
    queryKey: ["travel-groups"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("travel_groups")
        .select("*")
        .order("year", { ascending: true })
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <section id="grupos" className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Próximos Grupos</h2>
            <p className="text-lg text-muted-foreground">Carregando...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="grupos" className="py-20 px-4 bg-secondary/30">
      <div className="container mx-auto max-w-7xl">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Próximos Grupos</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Escolha a data ideal para sua viagem à Terra Santa
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {groups?.map((group, index) => (
            <Card 
              key={group.id} 
              className="overflow-hidden hover:shadow-large transition-smooth animate-fade-in group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {group.image_url && (
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={group.image_url} 
                    alt={group.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-smooth"
                  />
                </div>
              )}
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={group.status === "open" ? "default" : "secondary"}>
                    {group.status === "open" ? "Vagas Abertas" : "Esgotado"}
                  </Badge>
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {group.year}
                  </span>
                </div>
                <CardTitle>{group.title}</CardTitle>
                {group.description && (
                  <CardDescription className="line-clamp-2">
                    {group.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {group.price && (
                  <p className="text-2xl font-bold text-primary mb-4">
                    R$ {group.price.toLocaleString("pt-BR")}
                  </p>
                )}
                <Button 
                  className="w-full"
                  onClick={() => navigate(`/grupo/${group.id}`)}
                >
                  Ver Detalhes
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {!groups || groups.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Nenhum grupo disponível no momento.</p>
          </div>
        )}
      </div>
    </section>
  );
};
