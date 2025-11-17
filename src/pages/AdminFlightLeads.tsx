import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Phone, MessageCircle, Plane, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const AdminFlightLeads = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
      }
    };
    checkAuth();
  }, [navigate]);

  const getWhatsAppLink = (phone: string) => {
    if (!phone) return '';
    let cleanNumber = phone.replace(/\D/g, '');
    
    // Ensure number starts with country code 55
    if (!cleanNumber.startsWith('55')) {
      cleanNumber = '55' + cleanNumber;
    }
    
    return `https://wa.me/${cleanNumber}`;
  };

  const { data: leads, isLoading } = useQuery({
    queryKey: ["admin-flight-leads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("flight_leads")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plane className="h-6 w-6 text-primary" />
              Solicitações de Passagens Aéreas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Carregando...</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>WhatsApp</TableHead>
                      <TableHead>Rota</TableHead>
                      <TableHead>Datas</TableHead>
                      <TableHead>Passageiros</TableHead>
                      <TableHead>Data da Solicitação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads?.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="font-medium">{lead.name}</TableCell>
                        <TableCell>
                          <a href={`mailto:${lead.email}`} className="hover:underline text-primary">
                            {lead.email}
                          </a>
                        </TableCell>
                        <TableCell>
                          {lead.whatsapp && (
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{lead.whatsapp}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                asChild
                              >
                                <a href={getWhatsAppLink(lead.whatsapp)} target="_blank" rel="noopener noreferrer">
                                  <MessageCircle className="h-4 w-4" />
                                </a>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                asChild
                              >
                                <a href={`tel:${lead.whatsapp}`}>
                                  <Phone className="h-4 w-4" />
                                </a>
                              </Button>
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <span>{lead.origin}</span>
                            <MapPin className="h-3 w-3" />
                            <span>{lead.destination}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm space-y-1">
                            <div>Ida: {format(new Date(lead.departure_date), "dd/MM/yyyy")}</div>
                            <div>Volta: {format(new Date(lead.return_date), "dd/MM/yyyy")}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm space-y-1">
                            <div>Total: {lead.total_people}</div>
                            <div>Adultos: {lead.adults}</div>
                            {lead.children > 0 && (
                              <>
                                <div>Crianças: {lead.children}</div>
                                {lead.children_ages && (
                                  <div className="text-muted-foreground">Idades: {lead.children_ages}</div>
                                )}
                              </>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {format(new Date(lead.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminFlightLeads;
