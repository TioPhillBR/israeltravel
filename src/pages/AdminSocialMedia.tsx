import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { z } from "zod";
import { Label } from "@/components/ui/label";

const socialMediaSchema = z.object({
  platform: z.string()
    .trim()
    .min(1, { message: "Plataforma é obrigatória" })
    .max(50, { message: "Plataforma deve ter no máximo 50 caracteres" }),
  url: z.string()
    .trim()
    .url({ message: "URL inválida. Deve começar com http:// ou https://" })
    .max(500, { message: "URL deve ter no máximo 500 caracteres" })
    .refine((url) => {
      // Impedir URLs com api.whatsapp.com
      if (url.includes('api.whatsapp.com')) {
        return false;
      }
      return true;
    }, { message: "Use wa.me para links do WhatsApp, não api.whatsapp.com" })
    .refine((url) => {
      // Validar domínios comuns de redes sociais
      const validDomains = [
        'facebook.com', 'fb.com', 'instagram.com', 'twitter.com', 'x.com',
        'youtube.com', 'youtu.be', 'linkedin.com', 'tiktok.com', 
        'wa.me', 'whatsapp.com', 'pinterest.com', 'snapchat.com',
        'reddit.com', 'tumblr.com', 'twitch.tv', 'vimeo.com'
      ];
      
      try {
        const urlObj = new URL(url);
        const hostname = urlObj.hostname.toLowerCase().replace('www.', '');
        
        // Verificar se é um domínio válido de rede social
        const isValidDomain = validDomains.some(domain => 
          hostname === domain || hostname.endsWith('.' + domain)
        );
        
        return isValidDomain;
      } catch {
        return false;
      }
    }, { message: "URL deve ser de uma rede social válida (Facebook, Instagram, WhatsApp, YouTube, LinkedIn, Twitter, TikTok, etc.)" }),
  icon_name: z.string()
    .trim()
    .min(1, { message: "Nome do ícone é obrigatório" })
    .max(50, { message: "Nome do ícone deve ter no máximo 50 caracteres" }),
  order_index: z.number()
    .int({ message: "Ordem deve ser um número inteiro" })
    .min(0, { message: "Ordem deve ser maior ou igual a 0" }),
});

type SocialMediaFormData = z.infer<typeof socialMediaSchema>;

const AdminSocialMedia = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAdmin, isLoading } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<SocialMediaFormData>({
    platform: "",
    url: "",
    icon_name: "",
    order_index: 0,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      navigate("/auth");
    }
  }, [user, isAdmin, isLoading, navigate]);

  const { data: socialMedia = [], isLoading: loadingSocial } = useQuery({
    queryKey: ["admin-social-media"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("social_media")
        .select("*")
        .order("order_index");
      if (error) throw error;
      return data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: SocialMediaFormData) => {
      const insertData = {
        platform: data.platform,
        url: data.url,
        icon_name: data.icon_name,
        order_index: data.order_index,
      };
      const { error } = await supabase.from("social_media").insert([insertData]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-social-media"] });
      toast.success("Rede social adicionada com sucesso!");
      resetForm();
    },
    onError: () => toast.error("Erro ao adicionar rede social"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: SocialMediaFormData }) => {
      const updateData = {
        platform: data.platform,
        url: data.url,
        icon_name: data.icon_name,
        order_index: data.order_index,
      };
      const { error } = await supabase.from("social_media").update(updateData).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-social-media"] });
      toast.success("Rede social atualizada com sucesso!");
      resetForm();
    },
    onError: () => toast.error("Erro ao atualizar rede social"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("social_media").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-social-media"] });
      toast.success("Rede social excluída com sucesso!");
    },
    onError: () => toast.error("Erro ao excluir rede social"),
  });

  const resetForm = () => {
    setFormData({ platform: "", url: "", icon_name: "", order_index: 0 });
    setEditingId(null);
    setDialogOpen(false);
    setErrors({});
  };

  const handleEdit = (social: any) => {
    setEditingId(social.id);
    setFormData({
      platform: social.platform,
      url: social.url,
      icon_name: social.icon_name,
      order_index: social.order_index,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    try {
      // Validar os dados antes de enviar
      const validatedData = socialMediaSchema.parse(formData);
      
      if (editingId) {
        updateMutation.mutate({ id: editingId, data: validatedData });
      } else {
        createMutation.mutate(validatedData);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(newErrors);
        toast.error("Por favor, corrija os erros no formulário");
      }
    }
  };

  if (isLoading || loadingSocial) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><p>Carregando...</p></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Gerenciar Redes Sociais</h1>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nova Rede Social
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Redes Sociais Cadastradas</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ordem</TableHead>
                  <TableHead>Plataforma</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Ícone</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {socialMedia.map((social: any) => (
                  <TableRow key={social.id}>
                    <TableCell>{social.order_index}</TableCell>
                    <TableCell>{social.platform}</TableCell>
                    <TableCell className="max-w-md truncate">{social.url}</TableCell>
                    <TableCell>{social.icon_name}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(social)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(social.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Rede Social" : "Nova Rede Social"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="platform">Plataforma *</Label>
              <Input
                id="platform"
                placeholder="Ex: Facebook, Instagram, YouTube"
                value={formData.platform}
                onChange={(e) => {
                  setFormData({ ...formData, platform: e.target.value });
                  if (errors.platform) setErrors({ ...errors, platform: "" });
                }}
                className={errors.platform ? "border-destructive" : ""}
              />
              {errors.platform && (
                <p className="text-sm text-destructive mt-1">{errors.platform}</p>
              )}
            </div>

            <div>
              <Label htmlFor="url">URL *</Label>
              <Input
                id="url"
                placeholder="https://www.facebook.com/sua-pagina"
                value={formData.url}
                onChange={(e) => {
                  setFormData({ ...formData, url: e.target.value });
                  if (errors.url) setErrors({ ...errors, url: "" });
                }}
                className={errors.url ? "border-destructive" : ""}
              />
              {errors.url && (
                <p className="text-sm text-destructive mt-1">{errors.url}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Use URLs válidas de redes sociais. Para WhatsApp, use: https://wa.me/5511999999999
              </p>
            </div>

            <div>
              <Label htmlFor="icon_name">Nome do Ícone *</Label>
              <Input
                id="icon_name"
                placeholder="Ex: Facebook, Instagram, Youtube, Linkedin, Twitter"
                value={formData.icon_name}
                onChange={(e) => {
                  setFormData({ ...formData, icon_name: e.target.value });
                  if (errors.icon_name) setErrors({ ...errors, icon_name: "" });
                }}
                className={errors.icon_name ? "border-destructive" : ""}
              />
              {errors.icon_name && (
                <p className="text-sm text-destructive mt-1">{errors.icon_name}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Use nomes de ícones Lucide (primeira letra maiúscula)
              </p>
            </div>

            <div>
              <Label htmlFor="order_index">Ordem *</Label>
              <Input
                id="order_index"
                type="number"
                placeholder="0"
                value={formData.order_index}
                onChange={(e) => {
                  setFormData({ ...formData, order_index: parseInt(e.target.value) || 0 });
                  if (errors.order_index) setErrors({ ...errors, order_index: "" });
                }}
                className={errors.order_index ? "border-destructive" : ""}
              />
              {errors.order_index && (
                <p className="text-sm text-destructive mt-1">{errors.order_index}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Ordem de exibição (0 = primeiro)
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
              <Button type="submit">
                {editingId ? "Atualizar" : "Adicionar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSocialMedia;
