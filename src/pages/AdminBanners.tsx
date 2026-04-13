import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Plus, Pencil, Trash2, GripVertical, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { ImageCropDialog } from "@/components/ImageCropDialog";
import { compressImage, fileToDataUrl, validateImageFile } from "@/lib/imageUtils";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

interface Banner {
  id: string;
  page: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  order_index: number | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// Sortable row component
function SortableBannerRow({
  banner,
  onEdit,
  onDelete,
}: {
  banner: Banner;
  onEdit: (banner: Banner) => void;
  onDelete: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: banner.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition ?? "transform 250ms cubic-bezier(0.25, 1, 0.5, 1)",
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 50 : undefined,
    position: "relative" as const,
    boxShadow: isDragging ? "0 8px 24px -4px rgba(0,0,0,0.15)" : undefined,
    background: isDragging ? "hsl(var(--muted))" : undefined,
    borderRadius: isDragging ? "8px" : undefined,
    scale: isDragging ? "1.02" : "1",
  };

  return (
    <TableRow ref={setNodeRef} style={style} className={isDragging ? "animate-pulse" : ""}>
      <TableCell>
        <button
          className="cursor-grab active:cursor-grabbing touch-none p-1"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      </TableCell>
      <TableCell>
        <img
          src={banner.image_url}
          alt={banner.title}
          className="w-24 h-14 object-cover rounded"
        />
      </TableCell>
      <TableCell className="whitespace-pre-line max-w-[200px]">{banner.title}</TableCell>
      <TableCell className="max-w-[250px] truncate">{banner.subtitle}</TableCell>
      <TableCell>
        <span className={`px-2 py-1 rounded text-xs ${banner.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {banner.active ? "Sim" : "Não"}
        </span>
      </TableCell>
      <TableCell>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={() => onEdit(banner)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive"
            onClick={() => {
              if (confirm("Tem certeza que deseja remover este banner?")) {
                onDelete(banner.id);
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

const AdminBanners = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedPage, setSelectedPage] = useState<string>("home");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    image_url: "",
    order_index: 0,
    active: true,
  });

  // Crop states
  const [cropOpen, setCropOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const { data: banners = [], isLoading } = useQuery({
    queryKey: ["admin-banners", selectedPage],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .eq("page", selectedPage)
        .order("order_index", { ascending: true });
      if (error) throw error;
      return data as Banner[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData & { id?: string; page: string }) => {
      if (data.id) {
        const { error } = await supabase.from("banners").update({
          title: data.title,
          subtitle: data.subtitle || null,
          image_url: data.image_url,
          order_index: data.order_index,
          active: data.active,
        }).eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("banners").insert({
          page: data.page,
          title: data.title,
          subtitle: data.subtitle || null,
          image_url: data.image_url,
          order_index: data.order_index,
          active: data.active,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      toast.success(editingBanner ? "Banner atualizado!" : "Banner criado!");
      closeDialog();
    },
    onError: () => toast.error("Erro ao salvar banner"),
  });

  const reorderMutation = useMutation({
    mutationFn: async (reorderedBanners: Banner[]) => {
      const updates = reorderedBanners.map((b, index) =>
        supabase.from("banners").update({ order_index: index }).eq("id", b.id)
      );
      const results = await Promise.all(updates);
      const failed = results.find((r) => r.error);
      if (failed?.error) throw failed.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      toast.success("Ordem atualizada!");
    },
    onError: () => toast.error("Erro ao reordenar banners"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("banners").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      toast.success("Banner removido!");
    },
    onError: () => toast.error("Erro ao remover banner"),
  });

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingBanner(null);
    setFormData({ title: "", subtitle: "", image_url: "", order_index: 0, active: true });
  };

  const openCreate = () => {
    setEditingBanner(null);
    setFormData({
      title: "",
      subtitle: "",
      image_url: "",
      order_index: banners.length,
      active: true,
    });
    setDialogOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle || "",
      image_url: banner.image_url,
      order_index: banner.order_index || 0,
      active: banner.active,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.image_url) {
      toast.error("Título e imagem são obrigatórios");
      return;
    }
    saveMutation.mutate({
      ...formData,
      id: editingBanner?.id,
      page: selectedPage,
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = banners.findIndex((b) => b.id === active.id);
    const newIndex = banners.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(banners, oldIndex, newIndex);

    // Optimistic update
    queryClient.setQueryData(["admin-banners", selectedPage], reordered);
    reorderMutation.mutate(reordered);
  };

  const handleImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setCropImageSrc(dataUrl);
    setCropOpen(true);
    e.target.value = "";
  };

  const handleImageDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setCropImageSrc(dataUrl);
    setCropOpen(true);
  };

  const handleCropComplete = async (croppedBlob: Blob) => {
    setIsUploading(true);
    try {
      const compressed = await compressImage(croppedBlob, 1920, 0.85);
      const fileName = `banners/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("travel-images")
        .upload(fileName, compressed, { contentType: "image/jpeg" });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("travel-images")
        .getPublicUrl(fileName);

      setFormData((prev) => ({ ...prev, image_url: urlData.publicUrl }));
      toast.success("Imagem carregada!");
    } catch {
      toast.error("Erro ao fazer upload da imagem");
    } finally {
      setIsUploading(false);
    }
  };

  const pageLabel = selectedPage === "home" ? "Página Inicial" : "Passagens Aéreas";

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold">Gerenciar Banners</h1>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Label>Página:</Label>
          <Select value={selectedPage} onValueChange={setSelectedPage}>
            <SelectTrigger className="w-[220px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="home">Página Inicial</SelectItem>
              <SelectItem value="passagens">Passagens Aéreas</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={openCreate} className="ml-auto">
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Banner
          </Button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : banners.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Nenhum banner cadastrado para {pageLabel}. Clique em "Adicionar Banner" para começar.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
                modifiers={[restrictToVerticalAxis]}
              >
                <SortableContext items={banners.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]"></TableHead>
                        <TableHead className="w-[120px]">Imagem</TableHead>
                        <TableHead>Título</TableHead>
                        <TableHead>Subtítulo</TableHead>
                        <TableHead className="w-[80px]">Ativo</TableHead>
                        <TableHead className="w-[120px]">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {banners.map((banner) => (
                        <SortableBannerRow
                          key={banner.id}
                          banner={banner}
                          onEdit={openEdit}
                          onDelete={(id) => deleteMutation.mutate(id)}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </SortableContext>
              </DndContext>
            </CardContent>
          </Card>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingBanner ? "Editar Banner" : "Novo Banner"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Título *</Label>
                <Textarea
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Título do banner"
                  rows={2}
                />
              </div>
              <div>
                <Label>Subtítulo</Label>
                <Input
                  value={formData.subtitle}
                  onChange={(e) => setFormData((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="Subtítulo do banner"
                />
              </div>
              <div>
                <Label>Imagem *</Label>
                <div
                  className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-primary transition-colors"
                  onDrop={handleImageDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => document.getElementById("banner-image-input")?.click()}
                >
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground">Enviando...</p>
                    </div>
                  ) : formData.image_url ? (
                    <img src={formData.image_url} alt="Preview" className="max-h-40 mx-auto rounded" />
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Clique ou arraste uma imagem (1920x1080 recomendado)
                      </p>
                    </div>
                  )}
                </div>
                <input
                  id="banner-image-input"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageFileSelect}
                />
                <div className="mt-2">
                  <Label className="text-xs text-muted-foreground">Ou cole a URL:</Label>
                  <Input
                    value={formData.image_url}
                    onChange={(e) => setFormData((p) => ({ ...p, image_url: e.target.value }))}
                    placeholder="https://..."
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Switch
                  checked={formData.active}
                  onCheckedChange={(checked) => setFormData((p) => ({ ...p, active: checked }))}
                />
                <Label>Ativo</Label>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="outline" onClick={closeDialog}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? "Salvando..." : "Salvar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Crop Dialog */}
        <ImageCropDialog
          open={cropOpen}
          onOpenChange={setCropOpen}
          imageSrc={cropImageSrc}
          aspectRatio={16 / 9}
          targetWidth={1920}
          targetHeight={1080}
          onCropComplete={handleCropComplete}
          title="Recortar Banner"
        />
      </div>
    </div>
  );
};

export default AdminBanners;
