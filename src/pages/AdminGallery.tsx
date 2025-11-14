import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortableGalleryItem } from "@/components/SortableGalleryItem";

const AdminGallery = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [localImages, setLocalImages] = useState<Array<{ id: string; url: string; alt_text: string | null; order_index: number | null }>>([]);
  const [formData, setFormData] = useState({
    url: "",
    alt_text: "",
    order_index: 0,
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate("/auth");
    });
  }, [navigate]);

  const { data: images, isLoading } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("gallery_images")
        .select("*")
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (images) {
      setLocalImages(images);
      setHasChanges(false);
    }
  }, [images]);

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await (supabase as any).from("gallery_images").insert([data]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
      toast.success("Imagem adicionada com sucesso!");
      setIsDialogOpen(false);
      setFormData({ url: "", alt_text: "", order_index: 0 });
    },
    onError: () => toast.error("Erro ao adicionar imagem"),
  });

  const updateOrderMutation = useMutation({
    mutationFn: async (images: typeof localImages) => {
      const updates = images.map((img, index) => 
        (supabase as any)
          .from("gallery_images")
          .update({ order_index: index, alt_text: img.alt_text })
          .eq("id", img.id)
      );
      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
      toast.success("Ordem e legendas atualizadas com sucesso!");
      setHasChanges(false);
    },
    onError: () => toast.error("Erro ao atualizar ordem"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from("gallery_images").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-gallery"] });
      toast.success("Imagem excluída com sucesso!");
    },
    onError: () => toast.error("Erro ao excluir imagem"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = localImages.findIndex((img) => img.id === active.id);
      const newIndex = localImages.findIndex((img) => img.id === over.id);
      setLocalImages(arrayMove(localImages, oldIndex, newIndex));
      setHasChanges(true);
    }
  };

  const handleCaptionChange = (id: string, caption: string) => {
    setLocalImages(localImages.map(img => 
      img.id === id ? { ...img, alt_text: caption } : img
    ));
    setHasChanges(true);
  };

  const handleRemove = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleSaveOrder = () => {
    updateOrderMutation.mutate(localImages);
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-xl font-bold">Gerenciar Galeria</h1>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Imagens da Galeria</CardTitle>
            <div className="flex gap-2">
              {hasChanges && (
                <Button onClick={handleSaveOrder} disabled={updateOrderMutation.isPending}>
                  <Save className="mr-2 h-4 w-4" />
                  {updateOrderMutation.isPending ? "Salvando..." : "Salvar Alterações"}
                </Button>
              )}
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Nova Imagem
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nova Imagem</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="url">URL da Imagem</Label>
                      <Input
                        id="url"
                        value={formData.url}
                        onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="alt_text">Texto Alternativo</Label>
                      <Input
                        id="alt_text"
                        value={formData.alt_text}
                        onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="order_index">Ordem</Label>
                      <Input
                        id="order_index"
                        type="number"
                        value={formData.order_index}
                        onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
                      />
                    </div>
                    <Button type="submit" className="w-full">Adicionar</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Carregando...</p>
            ) : localImages.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma imagem adicionada ainda.</p>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={localImages.map((img) => img.id)} strategy={verticalListSortingStrategy}>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {localImages.map((image) => (
                      <SortableGalleryItem
                        key={image.id}
                        id={image.id}
                        url={image.url}
                        caption={image.alt_text || ""}
                        onCaptionChange={(value) => handleCaptionChange(image.id, value)}
                        onRemove={() => handleRemove(image.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminGallery;
