import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ArrowLeft, Save, DollarSign, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/logo.avif";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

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

const formatDecimalInput = (value: number): string => {
  return value.toString().replace('.', ',');
};

const parseDecimalInput = (value: string): number => {
  const cleaned = value.replace(/[^\d,.-]/g, '');
  const normalized = cleaned.replace(',', '.');
  const parsed = parseFloat(normalized);
  return isNaN(parsed) ? 0 : parsed;
};

const AdminCostCalculator = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading } = useAuth();
  const queryClient = useQueryClient();

  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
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
        .select("id, title, year, price")
        .order("year", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const selectedGroup = groups?.find(g => g.id === selectedGroupId);
  const precoAtual = selectedGroup?.price ?? 0;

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
  const precoNovo = precoVenda * cotacaoDolar;
  const lucro = precoVenda - totalCustos;
  const margemLucro = precoVenda > 0 ? (lucro / precoVenda) * 100 : 0;

  const costSchema = z.object({
    cotacao_dolar: z.number().positive({ message: "A cotação do dólar deve ser maior que zero" }),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      // Validar cotação do dólar
      try {
        costSchema.parse({ cotacao_dolar: cotacaoDolar });
      } catch (error) {
        if (error instanceof z.ZodError) {
          throw new Error(error.errors[0].message);
        }
        throw error;
      }

      const costData = {
        group_id: selectedGroupId,
        ...costs,
        outros_custos: costs.outros_custos as any,
        cotacao_dolar: cotacaoDolar,
        total_custos: totalCustos,
        preco_venda: precoVenda,
        lucro: lucro,
      };

      // 1. Salvar custos
      const { error: costsError } = await supabase
        .from("travel_group_costs")
        .upsert([costData], { onConflict: "group_id" });

      if (costsError) throw costsError;

      // 2. Atualizar preço do grupo em BRL
      const precoVendaBRL = precoVenda * cotacaoDolar;
      
      const { error: groupError } = await supabase
        .from("travel_groups")
        .update({ price: precoVendaBRL })
        .eq("id", selectedGroupId);

      if (groupError) throw groupError;
    },
    onSuccess: () => {
      toast.success("Cálculo salvo e preço do grupo atualizado!");
      queryClient.invalidateQueries({ queryKey: ["travel-group-costs"] });
      queryClient.invalidateQueries({ queryKey: ["travel-groups"] });
      queryClient.invalidateQueries({ queryKey: ["group-financial-summary"] });
      refetchCosts();
    },
    onError: (error) => {
      toast.error("Erro ao salvar: " + error.message);
    },
  });

  const handleCostChange = (field: keyof CostData, value: string) => {
    const numericValue = parseDecimalInput(value);
    setCosts((prev) => ({ ...prev, [field]: Math.max(0, numericValue) }));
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

  const costFields = [
    { id: 'terrestre', label: 'Terrestre' },
    { id: 'aereo_internacional', label: 'Aéreo Internacional' },
    { id: 'aereo_domestico', label: 'Aéreo Doméstico' },
    { id: 'seguro_viagem', label: 'Seguro Viagem' },
    { id: 'taxas_terceiros', label: 'Taxas de Terceiros' },
    { id: 'ajuda_ministerial', label: 'Ajuda Ministerial' },
    { id: 'custo_operacional', label: 'Custo Operacional' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Israel Travel" className="h-10" />
            <h1 className="text-xl font-bold">Calculadora de Custo</h1>
          </div>
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            <ArrowLeft className="mr-2 h-4 w-4" />Voltar
          </Button>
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
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />Cotação do Dólar
                </CardTitle>
                <CardDescription>Use vírgula para decimais (ex: 5,85)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Label className="text-lg font-semibold">R$</Label>
                  <Input
                    type="text"
                    value={formatDecimalInput(cotacaoDolar)}
                    onChange={(e) => setCotacaoDolar(parseDecimalInput(e.target.value))}
                    className={`max-w-[200px] ${cotacaoDolar <= 0 ? "border-red-500" : ""}`}
                    placeholder="5,00"
                  />
                </div>
                {cotacaoDolar <= 0 && (
                  <p className="text-sm text-red-500 mt-2">
                    A cotação deve ser maior que zero
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Custos (USD)</CardTitle>
                <CardDescription>Use vírgula para decimais (ex: 1250,50)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {costFields.map(field => (
                    <div key={field.id} className="space-y-2">
                      <Label htmlFor={field.id}>{field.label}</Label>
                      <Input
                        id={field.id}
                        type="text"
                        value={formatDecimalInput(costs[field.id as keyof CostData] as number)}
                        onChange={(e) => handleCostChange(field.id as keyof CostData, e.target.value)}
                        placeholder="0,00"
                      />
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(convertToBRL(costs[field.id as keyof CostData] as number))}
                      </p>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="max-w-xs space-y-2">
                  <Label htmlFor="markup">Markup (%)</Label>
                  <Input
                    id="markup"
                    type="text"
                    value={formatDecimalInput(costs.markup_percentual)}
                    onChange={(e) => handleCostChange("markup_percentual", e.target.value)}
                    placeholder="15,5"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="mb-6">
              <CardHeader><CardTitle>Resultados</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Total de Custos</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <p className="text-2xl font-bold">{formatCurrency(totalCustos, 'USD')}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(convertToBRL(totalCustos))}</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-50 dark:bg-green-950/20 border-green-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Preço de Venda</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <p className="text-2xl font-bold">{formatCurrency(precoVenda, 'USD')}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(convertToBRL(precoVenda))}</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-50 dark:bg-purple-950/20 border-purple-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Lucro</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1">
                      <p className="text-2xl font-bold">{formatCurrency(lucro, 'USD')}</p>
                      <p className="text-sm text-muted-foreground">{formatCurrency(convertToBRL(lucro))}</p>
                      <p className="text-xs text-muted-foreground mt-2">Margem: {margemLucro.toFixed(2).replace('.', ',')}%</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button 
                onClick={() => setShowConfirmDialog(true)} 
                disabled={saveMutation.isPending || cotacaoDolar <= 0}
              >
                <Save className="mr-2 h-4 w-4" />{saveMutation.isPending ? "Salvando..." : "Salvar"}
              </Button>
            </div>

            <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Confirmar Atualização de Preço
                  </AlertDialogTitle>
                  <AlertDialogDescription asChild>
                    <div className="space-y-4">
                      <p>O preço do grupo <strong>{selectedGroup?.title}</strong> será atualizado:</p>
                      
                      <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-1">Preço Atual</p>
                          <p className="text-lg font-semibold text-red-600 line-through">
                            {formatCurrency(precoAtual)}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-1">Novo Preço</p>
                          <p className="text-lg font-semibold text-green-600">
                            {formatCurrency(precoNovo)}
                          </p>
                        </div>
                      </div>

                      {precoAtual > 0 && (
                        <p className="text-sm text-muted-foreground text-center">
                          Diferença: {precoNovo >= precoAtual ? "+" : ""}{formatCurrency(precoNovo - precoAtual)} 
                          ({precoNovo >= precoAtual ? "+" : ""}{((precoNovo - precoAtual) / precoAtual * 100).toFixed(1).replace('.', ',')}%)
                        </p>
                      )}
                    </div>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={() => saveMutation.mutate()}>
                    Confirmar e Salvar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminCostCalculator;
