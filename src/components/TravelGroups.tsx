import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Users, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useMemo } from "react";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";

interface GroupWithParticipants {
  id: string;
  title: string;
  description?: string;
  image_url?: string;
  year: number;
  price?: number;
  status: string;
  max_participants?: number;
  participants_count: number;
}

export const TravelGroups = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  
  const { data: groups, isLoading } = useQuery({
    queryKey: ["travel-groups-with-participants"],
    queryFn: async () => {
      // Fetch groups
      const { data: groupsData, error: groupsError } = await supabase
        .from("travel_groups")
        .select("*")
        .order("year", { ascending: true })
        .order("created_at", { ascending: false });
      
      if (groupsError) throw groupsError;

      // Fetch participant counts per group
      const { data: participantCounts, error: countError } = await supabase
        .from("group_participants")
        .select("group_id")
        .eq("status", "ativo");

      if (countError) throw countError;

      // Count participants per group
      const countMap: Record<string, number> = {};
      participantCounts?.forEach(p => {
        countMap[p.group_id] = (countMap[p.group_id] || 0) + 1;
      });

      // Merge data
      return groupsData?.map(group => ({
        ...group,
        participants_count: countMap[group.id] || 0
      })) as GroupWithParticipants[];
    },
  });

  const filteredGroups = useMemo(() => {
    if (!groups) return [];
    
    return groups.filter(group => 
      group.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      group.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [groups, searchTerm]);

  const totalPages = Math.ceil(filteredGroups.length / itemsPerPage);
  const paginatedGroups = filteredGroups.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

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
        <div className="text-center mb-8 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Próximos Grupos</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Escolha a data ideal para sua viagem à Terra Santa
          </p>
        </div>

        <div className="mb-8 max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              type="text"
              placeholder="Buscar grupos..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {paginatedGroups?.map((group, index) => {
            const availableSpots = group.max_participants 
              ? group.max_participants - group.participants_count 
              : null;
            const isSoldOut = group.status !== "open" || (availableSpots !== null && availableSpots <= 0);
            
            return (
              <Card 
                key={group.id} 
                className="overflow-hidden animate-fade-in group flex flex-col h-full border-2 border-transparent hover:border-primary/30 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] hover:-translate-y-2 transition-all duration-300 ease-out"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {group.image_url && (
                  <div className="aspect-video overflow-hidden relative">
                    <img 
                      src={group.image_url} 
                      alt={group.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                )}
                <CardHeader className="flex-grow">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={isSoldOut ? "secondary" : "default"}>
                      {isSoldOut ? "Esgotado" : "Vagas Abertas"}
                    </Badge>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {group.year}
                    </span>
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors duration-300">
                    {group.title}
                  </CardTitle>
                  {group.description && (
                    <CardDescription className="line-clamp-2">
                      {group.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="mt-auto space-y-4">
                  <div className="flex items-center justify-between">
                    {group.price && (
                      <p className="text-2xl font-bold text-primary">
                        R$ {group.price.toLocaleString("pt-BR")}
                      </p>
                    )}
                    {availableSpots !== null && (
                      <div className="flex items-center gap-1.5 text-sm">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className={availableSpots <= 5 && availableSpots > 0 ? "text-orange-500 font-semibold" : "text-muted-foreground"}>
                          {availableSpots > 0 ? `${availableSpots} vagas` : "Esgotado"}
                        </span>
                      </div>
                    )}
                  </div>
                  <Button 
                    className="w-full group-hover:bg-primary/90 transition-colors"
                    onClick={() => navigate(`/grupo/${group.id}`)}
                  >
                    Ver Detalhes
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredGroups.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {searchTerm ? "Nenhum grupo encontrado com esses termos." : "Nenhum grupo disponível no momento."}
            </p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-12">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      onClick={() => setCurrentPage(page)}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </section>
  );
};
