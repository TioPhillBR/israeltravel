import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trash2, Plus, Mail, Phone, Receipt } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { AddPaymentDialog } from "./AddPaymentDialog";
import { ParticipantPaymentsDialog } from "./ParticipantPaymentsDialog";

interface ParticipantCardProps {
  participant: any;
  onDelete: () => void;
  groupId: string;
}

export function ParticipantCard({ participant, onDelete, groupId }: ParticipantCardProps) {
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentsListOpen, setPaymentsListOpen] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const percentagePaid = participant.valor_total > 0
    ? (participant.valor_pago / participant.valor_total) * 100
    : 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativo":
        return "bg-green-500";
      case "cancelado":
        return "bg-red-500";
      case "lista_espera":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "ativo":
        return "Ativo";
      case "cancelado":
        return "Cancelado";
      case "lista_espera":
        return "Lista de Espera";
      default:
        return status;
    }
  };

  return (
    <>
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">{participant.nome_completo}</h3>
                <Badge className={getStatusColor(participant.status)}>
                  {getStatusLabel(participant.status)}
                </Badge>
              </div>

              <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  {participant.email}
                </div>
                {participant.telefone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-3 w-3" />
                    {participant.telefone}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progresso de Pagamento</span>
                  <span className="font-medium">{percentagePaid.toFixed(0)}%</span>
                </div>
                <Progress value={percentagePaid} className="h-2" />
                <div className="flex justify-between text-sm">
                  <span>Pago: <span className="font-semibold text-green-600">{formatCurrency(participant.valor_pago)}</span></span>
                  <span>Pendente: <span className="font-semibold text-orange-600">{formatCurrency(participant.valor_pendente)}</span></span>
                  <span>Total: <span className="font-semibold">{formatCurrency(participant.valor_total)}</span></span>
                </div>
              </div>

              {participant.observacoes && (
                <p className="text-sm text-muted-foreground italic">
                  {participant.observacoes}
                </p>
              )}
            </div>

            <div className="flex gap-2 ml-4">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPaymentsListOpen(true)}
              >
                <Receipt className="h-4 w-4 mr-1" />
                Ver Pagamentos
              </Button>
              <Button
                size="sm"
                onClick={() => setPaymentDialogOpen(true)}
                disabled={participant.status !== "ativo"}
              >
                <Plus className="h-4 w-4 mr-1" />
                Pagamento
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={onDelete}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AddPaymentDialog
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
        participantId={participant.id}
        groupId={groupId}
        participantName={participant.nome_completo}
      />

      <ParticipantPaymentsDialog
        open={paymentsListOpen}
        onOpenChange={setPaymentsListOpen}
        participant={participant}
        groupId={groupId}
      />
    </>
  );
}
