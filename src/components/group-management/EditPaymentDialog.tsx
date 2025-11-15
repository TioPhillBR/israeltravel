import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { toast } from "sonner";
import { format } from "date-fns";

interface EditPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: any;
  groupId: string;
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

export function EditPaymentDialog({
  open,
  onOpenChange,
  payment,
  groupId,
}: EditPaymentDialogProps) {
  const queryClient = useQueryClient();
  const [valor, setValor] = useState("");
  const [dataPagamento, setDataPagamento] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("");
  const [status, setStatus] = useState("");
  const [observacoes, setObservacoes] = useState("");

  useEffect(() => {
    if (payment) {
      setValor(formatDecimalInput(payment.valor));
      setDataPagamento(format(new Date(payment.data_pagamento), "yyyy-MM-dd"));
      setFormaPagamento(payment.forma_pagamento);
      setStatus(payment.status);
      setObservacoes(payment.observacoes || "");
    }
  }, [payment]);

  const updatePayment = useMutation({
    mutationFn: async () => {
      const valorNumerico = parseDecimalInput(valor);

      if (valorNumerico <= 0) {
        throw new Error("O valor deve ser maior que zero");
      }

      if (!dataPagamento || !formaPagamento || !status) {
        throw new Error("Preencha todos os campos obrigatórios");
      }

      const { error } = await supabase
        .from("group_payments")
        .update({
          valor: valorNumerico,
          data_pagamento: dataPagamento,
          forma_pagamento: formaPagamento,
          status: status,
          observacoes: observacoes || null,
        })
        .eq("id", payment.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participant-payments"] });
      queryClient.invalidateQueries({ queryKey: ["group-participants"] });
      queryClient.invalidateQueries({ queryKey: ["group-financial-summary"] });
      queryClient.invalidateQueries({ queryKey: ["group-payments"] });
      toast.success("Pagamento atualizado com sucesso!");
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast.error("Erro ao atualizar pagamento: " + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePayment.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar Pagamento</DialogTitle>
          <DialogDescription>
            Atualize as informações do pagamento
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="valor">Valor (R$) *</Label>
            <Input
              id="valor"
              type="text"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
              required
            />
            <p className="text-xs text-muted-foreground">
              Use vírgula para decimais (ex: 1.500,50)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="data">Data do Pagamento *</Label>
            <Input
              id="data"
              type="date"
              value={dataPagamento}
              onChange={(e) => setDataPagamento(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="forma">Forma de Pagamento *</Label>
            <Select value={formaPagamento} onValueChange={setFormaPagamento}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione a forma" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pix">PIX</SelectItem>
                <SelectItem value="dinheiro">Dinheiro</SelectItem>
                <SelectItem value="cartao_credito">Cartão de Crédito</SelectItem>
                <SelectItem value="cartao_debito">Cartão de Débito</SelectItem>
                <SelectItem value="transferencia">Transferência</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status *</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pendente">Pendente</SelectItem>
                <SelectItem value="confirmado">Confirmado</SelectItem>
                <SelectItem value="estornado">Estornado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Observações adicionais..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={updatePayment.isPending}>
              {updatePayment.isPending ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
