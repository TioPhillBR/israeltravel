import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { ParticipantCard } from "./ParticipantCard";
import { AddParticipantDialog } from "./AddParticipantDialog";
import { toast } from "@/hooks/use-toast";

interface ParticipantsTabProps {
  groupId: string;
  groupData: any;
}

export function ParticipantsTab({ groupId, groupData }: ParticipantsTabProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: participants, isLoading } = useQuery({
    queryKey: ["group-participants", groupId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("group_participants")
        .select("*")
        .eq("group_id", groupId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!groupId,
  });

  const deleteParticipant = useMutation({
    mutationFn: async (participantId: string) => {
      const { error } = await supabase
        .from("group_participants")
        .delete()
        .eq("id", participantId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group-participants"] });
      queryClient.invalidateQueries({ queryKey: ["group-financial-summary"] });
      toast({
        title: "Participante removido",
        description: "O participante foi removido com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao remover participante",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return <div>Carregando participantes...</div>;
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Participantes do Grupo</CardTitle>
              <CardDescription>
                Gerencie os participantes e seus pagamentos
              </CardDescription>
            </div>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Participante
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {participants && participants.length > 0 ? (
            <div className="grid gap-4">
              {participants.map((participant) => (
                <ParticipantCard
                  key={participant.id}
                  participant={participant}
                  onDelete={() => deleteParticipant.mutate(participant.id)}
                  groupId={groupId}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                Nenhum participante cadastrado ainda.
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setDialogOpen(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Primeiro Participante
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AddParticipantDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        groupId={groupId}
        groupPrice={groupData?.price || 0}
      />
    </div>
  );
}
