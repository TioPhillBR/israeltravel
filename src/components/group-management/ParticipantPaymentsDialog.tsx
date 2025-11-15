import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Plus } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { AddPaymentDialog } from "./AddPaymentDialog";
import { EditPaymentDialog } from "./EditPaymentDialog";

interface ParticipantPaymentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participant: any;
  groupId: string;
}

export function ParticipantPaymentsDialog({
  open,
  onOpenChange,
  participant,
  groupId,
}: ParticipantPaymentsDialogProps) {
  const queryClient = useQueryClient();
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);
  const [editPaymentOpen, setEditPaymentOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const { data: payments, isLoading } = useQuery({
    queryKey: ["participant-payments", participant?.id],
    queryFn: async () => {
      if (!participant?.id) return [];
      
      const { data, error } = await supabase
        .from("group_payments")
        .select("*")
        .eq("participant_id", participant.id)
        .order("data_pagamento", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!participant?.id && open,
  });

  const deletePayment = useMutation({
    mutationFn: async (paymentId: string) => {
      const { error } = await supabase
        .from("group_payments")
        .delete()
        .eq("id", paymentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["participant-payments"] });
      queryClient.invalidateQueries({ queryKey: ["group-participants"] });
      queryClient.invalidateQueries({ queryKey: ["group-financial-summary"] });
      queryClient.invalidateQueries({ queryKey: ["group-payments"] });
      toast.success("Pagamento removido com sucesso!");
    },
    onError: (error: any) => {
      toast.error("Erro ao remover pagamento: " + error.message);
    },
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmado":
        return "bg-green-500";
      case "pendente":
        return "bg-yellow-500";
      case "estornado":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "confirmado":
        return "Confirmado";
      case "pendente":
        return "Pendente";
      case "estornado":
        return "Estornado";
      default:
        return status;
    }
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels: Record<string, string> = {
      dinheiro: "Dinheiro",
      pix: "PIX",
      cartao_credito: "Cartão de Crédito",
      cartao_debito: "Cartão de Débito",
      transferencia: "Transferência",
    };
    return labels[method] || method;
  };

  const handleEdit = (payment: any) => {
    setSelectedPayment(payment);
    setEditPaymentOpen(true);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pagamentos de {participant?.nome_completo}</DialogTitle>
            <DialogDescription>
              Visualize e gerencie todos os pagamentos deste participante
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-xl font-bold">{formatCurrency(participant?.valor_total || 0)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Pago</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(participant?.valor_pago || 0)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Pendente</p>
                <p className="text-xl font-bold text-orange-600">{formatCurrency(participant?.valor_pendente || 0)}</p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setAddPaymentOpen(true)} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Pagamento
              </Button>
            </div>

            {isLoading ? (
              <div className="text-center py-8">Carregando pagamentos...</div>
            ) : payments && payments.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Forma</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Observações</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>
                        {format(new Date(payment.data_pagamento), "dd/MM/yyyy", {
                          locale: ptBR,
                        })}
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(payment.valor)}
                      </TableCell>
                      <TableCell>
                        {getPaymentMethodLabel(payment.forma_pagamento)}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(payment.status)}>
                          {getStatusLabel(payment.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-xs truncate">
                        {payment.observacoes || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(payment)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm("Deseja realmente remover este pagamento?")) {
                                deletePayment.mutate(payment.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  Nenhum pagamento registrado ainda.
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <AddPaymentDialog
        open={addPaymentOpen}
        onOpenChange={setAddPaymentOpen}
        groupId={groupId}
        participantId={participant?.id}
        participantName={participant?.nome_completo || ""}
      />

      {selectedPayment && (
        <EditPaymentDialog
          open={editPaymentOpen}
          onOpenChange={setEditPaymentOpen}
          payment={selectedPayment}
          groupId={groupId}
        />
      )}
    </>
  );
}
