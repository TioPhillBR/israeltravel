import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

interface AddParticipantDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  groupPrice: number;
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

export function AddParticipantDialog({
  open,
  onOpenChange,
  groupId,
  groupPrice,
}: AddParticipantDialogProps) {
  const queryClient = useQueryClient();
  const [valorUSD, setValorUSD] = useState<number>(0);
  const [formData, setFormData] = useState({
    nome_completo: "",
    email: "",
    telefone: "",
    cpf: "",
    data_nascimento: "",
    valor_total: 0,
    observacoes: "",
    status: "ativo",
  });

  const { data: groupCosts } = useQuery({
    queryKey: ["group-costs", groupId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("travel_group_costs")
        .select("cotacao_dolar, preco_venda")
        .eq("group_id", groupId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!groupId,
  });

  useEffect(() => {
    if (groupCosts?.preco_venda) {
      setValorUSD(groupCosts.preco_venda);
      const valorBRL = groupCosts.preco_venda * (groupCosts.cotacao_dolar || 5);
      setFormData(prev => ({ ...prev, valor_total: valorBRL }));
    }
  }, [groupCosts]);

  const { data: users } = useQuery({
    queryKey: ["users-profiles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("full_name");

      if (error) throw error;
      return data;
    },
  });

  const addParticipant = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await supabase
        .from("group_participants")
        .insert({
          group_id: groupId,
          ...data,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-participants"] });
      queryClient.invalidateQueries({ queryKey: ["group-financial-summary"] });
      toast({
        title: "Participante adicionado",
        description: "O participante foi adicionado com sucesso.",
      });
      onOpenChange(false);
      setFormData({
        nome_completo: "",
        email: "",
        telefone: "",
        cpf: "",
        data_nascimento: "",
        valor_total: 0,
        observacoes: "",
        status: "ativo",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao adicionar participante",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSelectUser = (userId: string) => {
    const user = users?.find((u) => u.id === userId);
    if (user) {
      setFormData((prev) => ({
        ...prev,
        nome_completo: user.full_name || "",
        email: user.email,
        telefone: user.phone || "",
      }));
    }
  };

  const handleValorUSDChange = (value: string) => {
    const usdValue = parseDecimalInput(value);
    setValorUSD(usdValue);
    const brlValue = usdValue * (groupCosts?.cotacao_dolar || 5);
    setFormData(prev => ({ ...prev, valor_total: brlValue }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addParticipant.mutate(formData);
  };

  const formatCurrency = (value: number, currency: 'USD' | 'BRL' = 'BRL') => {
    return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'pt-BR', {
      style: "currency",
      currency: currency,
    }).format(value);
  };

  const cotacao = groupCosts?.cotacao_dolar || 5;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Participante</DialogTitle>
          <DialogDescription>
            Adicione um novo participante ao grupo de viagem
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Buscar Usuário Cadastrado (Opcional)</Label>
            <Select onValueChange={handleSelectUser}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um usuário cadastrado" />
              </SelectTrigger>
              <SelectContent>
                {users?.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.full_name || user.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nome_completo">Nome Completo *</Label>
              <Input
                id="nome_completo"
                value={formData.nome_completo}
                onChange={(e) =>
                  setFormData({ ...formData, nome_completo: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                value={formData.telefone}
                onChange={(e) =>
                  setFormData({ ...formData, telefone: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                value={formData.cpf}
                onChange={(e) =>
                  setFormData({ ...formData, cpf: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="data_nascimento">Data de Nascimento</Label>
              <Input
                id="data_nascimento"
                type="date"
                value={formData.data_nascimento}
                onChange={(e) =>
                  setFormData({ ...formData, data_nascimento: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="valor_usd">Valor do Pacote (USD) *</Label>
              <Input
                id="valor_usd"
                type="text"
                value={formatDecimalInput(valorUSD)}
                onChange={(e) => handleValorUSDChange(e.target.value)}
                placeholder="0,00"
                required
              />
              <div className="bg-primary/10 border border-primary/20 rounded-md p-3 mt-2">
                <p className="text-sm font-medium text-muted-foreground">
                  {formatCurrency(valorUSD, 'USD')}
                </p>
                <p className="text-xl font-bold text-foreground mt-1">
                  {formatCurrency(formData.valor_total)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Cotação: R$ {cotacao.toFixed(2).replace('.', ',')}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(value) =>
                setFormData({ ...formData, status: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ativo">Ativo</SelectItem>
                <SelectItem value="lista_espera">Lista de Espera</SelectItem>
                <SelectItem value="cancelado">Cancelado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={formData.observacoes}
              onChange={(e) =>
                setFormData({ ...formData, observacoes: e.target.value })
              }
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={addParticipant.isPending}>
              {addParticipant.isPending ? "Adicionando..." : "Adicionar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
