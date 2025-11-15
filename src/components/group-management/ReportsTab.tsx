import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface ReportsTabProps {
  groupId: string;
  groupData: any;
}

export function ReportsTab({ groupId, groupData }: ReportsTabProps) {
  const handleExportCSV = () => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A exportação para CSV estará disponível em breve.",
    });
  };

  const handleExportPDF = () => {
    toast({
      title: "Funcionalidade em desenvolvimento",
      description: "A exportação para PDF estará disponível em breve.",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Relatórios Gerenciais</CardTitle>
          <CardDescription>
            Exporte dados e análises financeiras do grupo
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border-2 hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Relatório Completo
                </CardTitle>
                <CardDescription>
                  Resumo executivo com todos os dados do grupo
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" onClick={handleExportPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar PDF
                </Button>
                <Button variant="outline" className="w-full" onClick={handleExportCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Lista de Participantes
                </CardTitle>
                <CardDescription>
                  Todos os participantes e status de pagamento
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" onClick={handleExportPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar PDF
                </Button>
                <Button variant="outline" className="w-full" onClick={handleExportCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Histórico de Pagamentos
                </CardTitle>
                <CardDescription>
                  Registro completo de todos os pagamentos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" onClick={handleExportPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar PDF
                </Button>
                <Button variant="outline" className="w-full" onClick={handleExportCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors cursor-pointer">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Análise Financeira
                </CardTitle>
                <CardDescription>
                  Custos, receitas e análise de lucro
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full" onClick={handleExportPDF}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar PDF
                </Button>
                <Button variant="outline" className="w-full" onClick={handleExportCSV}>
                  <Download className="h-4 w-4 mr-2" />
                  Exportar CSV
                </Button>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-lg">Informações dos Relatórios</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• <strong>Relatório Completo:</strong> Inclui resumo executivo, lista de participantes, pagamentos e análise financeira completa.</p>
          <p>• <strong>Lista de Participantes:</strong> Dados pessoais, valores e status de pagamento de cada participante.</p>
          <p>• <strong>Histórico de Pagamentos:</strong> Todos os pagamentos com datas, valores e formas de pagamento.</p>
          <p>• <strong>Análise Financeira:</strong> Detalhamento de custos, receitas projetadas vs recebidas e análise de lucro.</p>
        </CardContent>
      </Card>
    </div>
  );
}
