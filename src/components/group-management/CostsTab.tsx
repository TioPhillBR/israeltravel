import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Calculator, TrendingUp, TrendingDown } from "lucide-react";

interface CostsTabProps {
  groupId: string;
  groupSummary: any;
}

export function CostsTab({ groupId, groupSummary }: CostsTabProps) {
  const navigate = useNavigate();

  const formatCurrency = (value: number | null, currency: 'USD' | 'BRL' = 'BRL') => {
    if (!value) return currency === 'USD' ? "$0.00" : "R$ 0,00";
    return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'pt-BR', {
      style: "currency",
      currency: currency,
    }).format(value);
  };

  if (!groupSummary) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">
            Nenhum custo cadastrado para este grupo.
          </p>
          <div className="flex justify-center mt-4">
            <Button onClick={() => navigate("/admin/calculadora")}>
              <Calculator className="h-4 w-4 mr-2" />
              Cadastrar Custos
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const lucroRealPositivo = (groupSummary.lucro_real_brl || 0) > 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Resumo de Custos</CardTitle>
              <CardDescription>
                Análise financeira do grupo
              </CardDescription>
            </div>
            <Button onClick={() => navigate("/admin/calculadora")}>
              <Calculator className="h-4 w-4 mr-2" />
              Editar Custos
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Total de Custos
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-lg font-medium text-muted-foreground">
                  {formatCurrency(groupSummary.total_custos_usd, 'USD')}
                </p>
                <p className="text-3xl font-bold text-foreground">
                  {formatCurrency(groupSummary.total_custos_brl)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Cotação: R$ {groupSummary.cotacao_dolar?.toFixed(2).replace('.', ',')}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Preço de Venda (por pessoa)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-lg font-medium text-muted-foreground">
                  {formatCurrency(groupSummary.preco_venda_usd, 'USD')}
                </p>
                <p className="text-3xl font-bold text-foreground">
                  {formatCurrency(groupSummary.preco_venda_usd * groupSummary.cotacao_dolar)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Cotação: R$ {groupSummary.cotacao_dolar?.toFixed(2).replace('.', ',')}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-muted/50">
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Lucro Projetado
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-lg font-medium text-muted-foreground">
                  {formatCurrency(groupSummary.lucro_projetado_usd, 'USD')}
                </p>
                <p className="text-3xl font-bold text-foreground">
                  {formatCurrency(groupSummary.lucro_projetado_usd * groupSummary.cotacao_dolar)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Cotação: R$ {groupSummary.cotacao_dolar?.toFixed(2).replace('.', ',')}
                </p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Análise Financeira Real</CardTitle>
          <CardDescription>
            Comparação entre projeção e realidade
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Receita Total Esperada
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {formatCurrency(groupSummary.receita_total)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900">
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Receita Recebida
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(groupSummary.receita_recebida)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {groupSummary.percentual_recebido?.toFixed(1)}% do total
                </p>
              </CardContent>
            </Card>

            <Card className={lucroRealPositivo 
              ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900"
              : "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900"
            }>
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  Lucro Real
                  {lucroRealPositivo ? (
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-600" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className={`text-2xl font-bold ${lucroRealPositivo ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                  {formatCurrency(groupSummary.lucro_real_brl)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Receita recebida - Custos totais
                </p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
