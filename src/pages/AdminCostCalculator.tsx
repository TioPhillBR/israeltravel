import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Plus, Trash2, Save, Calculator } from "lucide-react";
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

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      navigate("/admin");
      toast.error("Você não tem permissão para acessar esta página");
    }
  }, [user, isAdmin, isLoading, navigate]);

  // Fetch travel groups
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

  // Fetch existing costs for selected group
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

  // Load existing costs when selected group changes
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
    } else if (selectedGroupId) {
      // Reset form for new group
      setCosts({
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
    }
  }, [existingCosts, selectedGroupId]);

  // Calculate totals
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

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!selectedGroupId) {
        throw new Error("Selecione um grupo de viagem");
      }

      const costData = {
        group_id: selectedGroupId,
        terrestre: costs.terrestre,
        aereo_internacional: costs.aereo_internacional,
        aereo_domestico: costs.aereo_domestico,
        seguro_viagem: costs.seguro_viagem,
        taxas_terceiros: costs.taxas_terceiros,
        ajuda_ministerial: costs.ajuda_ministerial,
        custo_operacional: costs.custo_operacional,
        outros_custos: costs.outros_custos as any,
        markup_percentual: costs.markup_percentual,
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

  const addCustomCost = () => {
    setCosts((prev) => ({
      ...prev,
      outros_custos: [
        ...prev.outros_custos,
        { id: Date.now().toString(), nome: "", valor: 0 },
      ],
    }));
  };

  const updateCustomCost = (id: string, field: "nome" | "valor", value: string | number) => {
    setCosts((prev) => ({
      ...prev,
      outros_custos: prev.outros_custos.map((cost) =>
        cost.id === id ? { ...cost, [field]: value } : cost
      ),
    }));
  };

  const removeCustomCost = (id: string) => {
    setCosts((prev) => ({
      ...prev,
      outros_custos: prev.outros_custos.filter((cost) => cost.id !== id),
    }));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  if (isLoading || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Israel Travel" className="h-10" />
            <h1 className="text-xl font-bold">Calculadora de Custo</h1>
          </div>
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Group Selector */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Selecionar Grupo de Viagem</CardTitle>
            <CardDescription>Escolha o grupo para calcular os custos</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um grupo..." />
              </SelectTrigger>
              <SelectContent>
                {groups?.map((group) => (
                  <SelectItem key={group.id} value={group.id}>
                    {group.title} ({group.year})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {selectedGroupId && (
          <>
            {/* Fixed Costs */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Custos Fixos</CardTitle>
                <CardDescription>Informe os valores dos custos principais</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="terrestre">Terrestre</Label>
                    <Input
                      id="terrestre"
                      type="number"
                      min="0"
                      step="0.01"
                      value={costs.terrestre}
                      onChange={(e) => handleCostChange("terrestre", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="aereo_internacional">Aéreo Internacional</Label>
                    <Input
                      id="aereo_internacional"
                      type="number"
                      min="0"
                      step="0.01"
                      value={costs.aereo_internacional}
                      onChange={(e) => handleCostChange("aereo_internacional", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="aereo_domestico">Aéreo Doméstico</Label>
                    <Input
                      id="aereo_domestico"
                      type="number"
                      min="0"
                      step="0.01"
                      value={costs.aereo_domestico}
                      onChange={(e) => handleCostChange("aereo_domestico", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="seguro_viagem">Seguro Viagem</Label>
                    <Input
                      id="seguro_viagem"
                      type="number"
                      min="0"
                      step="0.01"
                      value={costs.seguro_viagem}
                      onChange={(e) => handleCostChange("seguro_viagem", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="taxas_terceiros">Taxas Terceiros</Label>
                    <Input
                      id="taxas_terceiros"
                      type="number"
                      min="0"
                      step="0.01"
                      value={costs.taxas_terceiros}
                      onChange={(e) => handleCostChange("taxas_terceiros", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="ajuda_ministerial">Ajuda Ministerial / Comissão</Label>
                    <Input
                      id="ajuda_ministerial"
                      type="number"
                      min="0"
                      step="0.01"
                      value={costs.ajuda_ministerial}
                      onChange={(e) => handleCostChange("ajuda_ministerial", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="custo_operacional">Custo Operacional</Label>
                    <Input
                      id="custo_operacional"
                      type="number"
                      min="0"
                      step="0.01"
                      value={costs.custo_operacional}
                      onChange={(e) => handleCostChange("custo_operacional", parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Custom Costs */}
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Custos Adicionais</CardTitle>
                    <CardDescription>Adicione outros custos específicos</CardDescription>
                  </div>
                  <Button onClick={addCustomCost} size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {costs.outros_custos.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum custo adicional. Clique em "Adicionar" para incluir.
                  </p>
                ) : (
                  costs.outros_custos.map((cost) => (
                    <div key={cost.id} className="flex gap-3 items-end">
                      <div className="flex-1">
                        <Label htmlFor={`nome-${cost.id}`}>Nome</Label>
                        <Input
                          id={`nome-${cost.id}`}
                          value={cost.nome}
                          onChange={(e) => updateCustomCost(cost.id, "nome", e.target.value)}
                          placeholder="Ex: Vistos"
                        />
                      </div>
                      <div className="w-40">
                        <Label htmlFor={`valor-${cost.id}`}>Valor</Label>
                        <Input
                          id={`valor-${cost.id}`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={cost.valor}
                          onChange={(e) => updateCustomCost(cost.id, "valor", parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeCustomCost(cost.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Markup and Results */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Markup e Resultados</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="max-w-xs">
                  <Label htmlFor="markup">Markup (%)</Label>
                  <Input
                    id="markup"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={costs.markup_percentual}
                    onChange={(e) => handleCostChange("markup_percentual", parseFloat(e.target.value) || 0)}
                  />
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">
                        Total de Custos
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                        {formatCurrency(totalCustos)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">
                        Preço de Venda
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                        {formatCurrency(precoVenda)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                        Lucro
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                        {formatCurrency(lucro)}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">
                        Margem de Lucro
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                        {margemLucro.toFixed(2)}%
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setCosts({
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
                  toast.success("Formulário limpo!");
                }}
              >
                Limpar
              </Button>
              <Button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                {saveMutation.isPending ? "Salvando..." : "Salvar Cálculo"}
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminCostCalculator;
