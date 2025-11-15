import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, DollarSign, Receipt, FileText, Calculator } from "lucide-react";
import { ParticipantsTab } from "@/components/group-management/ParticipantsTab";
import { PaymentsTab } from "@/components/group-management/PaymentsTab";
import { CostsTab } from "@/components/group-management/CostsTab";
import { ReportsTab } from "@/components/group-management/ReportsTab";

export default function AdminGroupManagement() {
  const { isAdmin, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const { data: groups } = useQuery({
    queryKey: ["travel-groups"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("travel_groups")
        .select("*")
        .order("year", { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const { data: groupSummary } = useQuery({
    queryKey: ["group-financial-summary", selectedGroup],
    queryFn: async () => {
      if (!selectedGroup) return null;

      const { data, error } = await supabase
        .from("group_financial_summary")
        .select("*")
        .eq("group_id", selectedGroup)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!selectedGroup,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    navigate("/");
    return null;
  }

  const formatCurrency = (value: number | null) => {
    if (!value) return "R$ 0,00";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const selectedGroupData = groups?.find((g) => g.id === selectedGroup);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold">Gestão de Grupos</h1>
              <p className="text-muted-foreground mt-2">
                Gerencie participantes, pagamentos e relatórios financeiros
              </p>
            </div>
          </div>

          <Select value={selectedGroup || ""} onValueChange={setSelectedGroup}>
            <SelectTrigger className="max-w-md">
              <SelectValue placeholder="Selecione um grupo de viagem" />
            </SelectTrigger>
            <SelectContent>
              {groups?.map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {group.title} - {group.year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedGroup && groupSummary && (
            <>
              {/* Cotação do Dólar Card */}
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Cotação do Dólar (USD → BRL)</p>
                      <p className="text-3xl font-bold text-primary mt-1">
                        R$ {groupSummary.cotacao_dolar?.toFixed(2).replace('.', ',')}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Todos os valores em dólares são convertidos usando esta cotação
                      </p>
                    </div>
                    <DollarSign className="h-12 w-12 text-primary/30" />
                  </div>
                </CardContent>
              </Card>

              {/* Financial Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Participantes
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {groupSummary.total_participantes || 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Receita Total
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(groupSummary.receita_total)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Receita Recebida
                  </CardTitle>
                  <Receipt className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(groupSummary.receita_recebida)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {groupSummary.percentual_recebido?.toFixed(1)}% recebido
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Receita Pendente
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">
                    {formatCurrency(groupSummary.receita_pendente)}
                  </div>
                </CardContent>
              </Card>
            </div>
            </>
          )}

          {selectedGroup ? (
            <Tabs defaultValue="participants" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4 lg:w-auto">
                <TabsTrigger value="participants">
                  <Users className="h-4 w-4 mr-2" />
                  Participantes
                </TabsTrigger>
                <TabsTrigger value="payments">
                  <Receipt className="h-4 w-4 mr-2" />
                  Pagamentos
                </TabsTrigger>
                <TabsTrigger value="costs">
                  <Calculator className="h-4 w-4 mr-2" />
                  Custos
                </TabsTrigger>
                <TabsTrigger value="reports">
                  <FileText className="h-4 w-4 mr-2" />
                  Relatórios
                </TabsTrigger>
              </TabsList>

              <TabsContent value="participants" className="space-y-4">
                <ParticipantsTab 
                  groupId={selectedGroup} 
                  groupData={selectedGroupData}
                />
              </TabsContent>

              <TabsContent value="payments" className="space-y-4">
                <PaymentsTab groupId={selectedGroup} />
              </TabsContent>

              <TabsContent value="costs" className="space-y-4">
                <CostsTab 
                  groupId={selectedGroup}
                  groupSummary={groupSummary}
                />
              </TabsContent>

              <TabsContent value="reports" className="space-y-4">
                <ReportsTab 
                  groupId={selectedGroup}
                  groupData={selectedGroupData}
                />
              </TabsContent>
            </Tabs>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">
                  Selecione um grupo
                </h3>
                <p className="text-muted-foreground text-center max-w-md">
                  Escolha um grupo de viagem acima para gerenciar participantes,
                  pagamentos e relatórios financeiros.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
