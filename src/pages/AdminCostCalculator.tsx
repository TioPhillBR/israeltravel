import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Plus, Trash2, Save, DollarSign } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.avif";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface CustomCost {
  id: string;
  nome: string;
  valor: number;
}

interface CostData {
  terrestre: number;
  aereo_internacional: number;
  aereo_domestico: number;
  seguro_viagem: number;
  taxas_terceiros: number;
  ajuda_ministerial: number;
  custo_operacional: number;
  outros_custos: CustomCost[];
  markup_percentual: number;
}

const AdminCostCalculator = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading } = useAuth();
  const queryClient = useQueryClient();

  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [costs, setCosts] = useState<CostData>({
    terrestre: 0,
    aereo_internacional: 0,
    aereo_domestico: 0,
    seguro_viagem: 0,
    taxas_terceiros: 0,
    ajuda_ministerial: 0,
    custo_operacional: 0,
    outros_custos: [],
    markup_percentual: 0,
  });
  
  const [cotacaoDolar, setCotacaoDolar] = useState<number>(5.00);

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      navigate("/admin");
      toast.error("Você não tem permissão para acessar esta página");
    }
  }, [user, isAdmin, isLoading, navigate]);

  const { data: groups } = useQuery({
    queryKey: ["travel-groups"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("travel_groups")
        .select("id, title, year")
        .order("year", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const { data: existingCosts, refetch: refetchCosts } = useQuery({
    queryKey: ["travel-group-costs", selectedGroupId],
    queryFn: async () => {
      if (!selectedGroupId) return null;
      
      const { data, error } = await supabase
        .from("travel_group_costs")
        .select("*")
        .eq("group_id", selectedGroupId)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!selectedGroupId,
  });

  useEffect(() => {
    if (existingCosts) {
      const outrosCustos = Array.isArray(existingCosts.outros_custos) 
        ? existingCosts.outros_custos as unknown as CustomCost[]
        : [];
      
      setCosts({
        terrestre: Number(existingCosts.terrestre) || 0,
        aereo_internacional: Number(existingCosts.aereo_internacional) || 0,
        aereo_domestico: Number(existingCosts.aereo_domestico) || 0,
        seguro_viagem: Number(existingCosts.seguro_viagem) || 0,
        taxas_terceiros: Number(existingCosts.taxas_terceiros) || 0,
        ajuda_ministerial: Number(existingCosts.ajuda_ministerial) || 0,
        custo_operacional: Number(existingCosts.custo_operacional) || 0,
        outros_custos: outrosCustos,
        markup_percentual: Number(existingCosts.markup_percentual) || 0,
      });
      setCotacaoDolar(Number(existingCosts.cotacao_dolar) || 5.00);
    }
  }, [existingCosts]);

  const totalCustos = 
    costs.terrestre +
    costs.aereo_internacional +
    costs.aereo_domestico +
    costs.seguro_viagem +
    costs.taxas_terceiros +
    costs.ajuda_ministerial +
    costs.custo_operacional +
    costs.outros_custos.reduce((sum, cost) => sum + cost.valor, 0);

  const precoVenda = totalCustos * (1 + costs.markup_percentual / 100);
  const lucro = precoVenda - totalCustos;
  const margemLucro = precoVenda > 0 ? (lucro / precoVenda) * 100 : 0;

  const saveMutation = useMutation({
    mutationFn: async () => {
      const costData = {
        group_id: selectedGroupId,
        ...costs,
        outros_custos: costs.outros_custos as any,
        cotacao_dolar: cotacaoDolar,
        total_custos: totalCustos,
        preco_venda: precoVenda,
        lucro: lucro,
      };

      const { error } = await supabase
        .from("travel_group_costs")
        .upsert([costData], { onConflict: "group_id" });

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Cálculo salvo com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["travel-group-costs"] });
      refetchCosts();
    },
    onError: (error) => {
      toast.error("Erro ao salvar: " + error.message);
    },
  });

  const handleCostChange = (field: keyof CostData, value: number) => {
    setCosts((prev) => ({ ...prev, [field]: Math.max(0, value) }));
  };

  const formatCurrency = (value: number, currency: 'USD' | 'BRL' = 'BRL') => {
    return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'pt-BR', {
      style: "currency",
      currency: currency,
    }).format(value);
  };

  const convertToBRL = (valueUSD: number) => valueUSD * cotacaoDolar;

  if (isLoading || !user || !isAdmin) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><p>Carregando...</p></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Israel Travel" className="h-10" />
            <h1 className="text-xl font-bold">Calculadora de Custo</h1>
          </div>
          <Button variant="ghost" onClick={() => navigate("/admin")}><ArrowLeft className="mr-2 h-4 w-4" />Voltar</Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Card className="mb-6">
          <CardHeader><CardTitle>Selecionar Grupo de Viagem</CardTitle></CardHeader>
          <CardContent>
            <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
              <SelectTrigger><SelectValue placeholder="Selecione um grupo..." /></SelectTrigger>
              <SelectContent>
                {groups?.map((group) => (
                  <SelectItem key={group.id} value={group.id}>{group.title} ({group.year})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedGroupId && (
          <>
            <Card className="mb-6 bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><DollarSign className="h-5 w-5" />Cotação do Dólar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Label className="text-lg font-semibold">R$</Label>
                  <Input type="number" step="0.01" min="0" value={cotacaoDolar} onChange={(e) => setCotacaoDolar(Number(e.target.value) || 0)} className="max-w-[200px]" />
                  <span className="text-sm text-muted-foreground">por dólar</span>
                </div>
              </CardContent>
            </Card>

            {/* Simplified UI with conversion display */}
            <Card className="mb-6">
              <CardHeader><CardTitle>Custos (USD)</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {[
                  { id: 'terrestre', label: 'Terrestre' },
                  { id: 'aereo_internacional', label: 'Aéreo Internacional' },
                  { id: 'aereo_domestico', label: 'Aéreo Doméstico' },
                  { id: 'seguro_viagem', label: 'Seguro Viagem' },
                  { id: 'taxas_terceiros', label: 'Taxas de Terceiros' },
                  { id: 'ajuda_ministerial', label: 'Ajuda Ministerial' },
                  { id: 'custo_operacional', label: 'Custo Operacional' },
                ].map(field => (
                  <div key={field.id} className="space-y-1">
                    <Label>{field.label} (USD)</Label>
                    <Input type="number" step="0.01" value={costs[field.id as keyof CostData] as number} onChange={(e) => handleCostChange(field.id as keyof CostData, parseFloat(e.target.value) || 0)} />
                    <p className="text-sm text-muted-foreground">{formatCurrency(convertToBRL(costs[field.id as keyof CostData] as number))}</p>
                  </div>
                ))}
                <div className="pt-4"><Label>Markup (%)</Label><Input type="number" step="0.1" value={costs.markup_percentual} onChange={(e) => handleCostChange("markup_percentual", parseFloat(e.target.value) || 0)} /></div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader><CardTitle>Resultados</CardTitle></CardHeader>
              <CardContent className="grid gap-4">
                <div><strong>Total:</strong> {formatCurrency(totalCustos, 'USD')} / {formatCurrency(convertToBRL(totalCustos))}</div>
                <div><strong>Preço Venda:</strong> {formatCurrency(precoVenda, 'USD')} / {formatCurrency(convertToBRL(precoVenda))}</div>
                <div><strong>Lucro:</strong> {formatCurrency(lucro, 'USD')} / {formatCurrency(convertToBRL(lucro))} ({margemLucro.toFixed(2)}%)</div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
                <Save className="mr-2 h-4 w-4" />{saveMutation.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminCostCalculator;
