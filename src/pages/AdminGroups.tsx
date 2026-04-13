import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Plus, Pencil, Trash2, X, Upload, Loader2, GripVertical, Crop, Images } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Switch } from "@/components/ui/switch";
import { SortableGalleryItem } from "@/components/SortableGalleryItem";
import { SortableScheduleItem } from "@/components/SortableScheduleItem";
import { SortablePaymentMethodItem } from "@/components/SortablePaymentMethodItem";
import { ImageCropDialog } from "@/components/ImageCropDialog";
import { GalleryCropDialog } from "@/components/GalleryCropDialog";
import { compressImage, fileToDataUrl, validateImageFile } from "@/lib/imageUtils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AdminGroups = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const defaultPaymentMethods = [
    { method: "pix", label: "PIX", discount_percentage: 0, enabled: true },
    { method: "boleto", label: "Boleto Bancário", discount_percentage: 0, enabled: true },
    { method: "cartao", label: "Cartão de Crédito", discount_percentage: 0, enabled: true },
  ];

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image_url: "",
    services_banner_url: "",
    payment_banner_url: "",
    info_banner_url: "",
    year: new Date().getFullYear(),
    price: "",
    max_participants: "",
    status: "open",
    itinerary: "",
    destinations: [] as string[],
    included_items: [] as string[],
    not_included_items: [] as string[],
    daily_schedule: [] as Array<{ day: number; title: string; description: string }>,
    gallery_images: [] as Array<{ url: string; caption: string; id: string }>,
    testimonials: [] as Array<{ participant_name: string; caravan_name: string; location: string; youtube_url: string; show_on_home: boolean }>,
    installment_options: [] as Array<{ parcelas: number; valor: number; descricao: string }>,
    installment_has_interest: false,
    installment_entry_percentage: 0,
    installment_entry_value: 0,
    installment_notes: "",
    payment_methods: defaultPaymentMethods as Array<{ method: string; label: string; discount_percentage: number; enabled: boolean }>,
  });

  const [newInstallment, setNewInstallment] = useState({ parcelas: "", valor: "" });
  const [newPaymentMethod, setNewPaymentMethod] = useState({ label: "", discount_percentage: 0 });

  const [newDestination, setNewDestination] = useState("");
  const [newIncluded, setNewIncluded] = useState("");
  const [newNotIncluded, setNewNotIncluded] = useState("");
  const [newGalleryImage, setNewGalleryImage] = useState({ url: "", caption: "", id: "" });
  const [newSchedule, setNewSchedule] = useState({ day: 1, title: "", description: "" });
  const [editingScheduleIndex, setEditingScheduleIndex] = useState<number | null>(null);
  const [newTestimonial, setNewTestimonial] = useState({ participant_name: "", caravan_name: "", location: "", youtube_url: "", show_on_home: false });
  
  const [isUploadingMainImage, setIsUploadingMainImage] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [scheduleToRemove, setScheduleToRemove] = useState<number | null>(null);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const scheduleFormRef = useRef<HTMLDivElement>(null);
  
  // Estados para crop do banner
  const [bannerCropOpen, setBannerCropOpen] = useState(false);
  const [bannerImageSrc, setBannerImageSrc] = useState("");
  const [bannerDragActive, setBannerDragActive] = useState(false);
  
  // Estados para banner de pagamento (16:9 - 1920x1080)
  const [paymentBannerCropOpen, setPaymentBannerCropOpen] = useState(false);
  const [paymentBannerImageSrc, setPaymentBannerImageSrc] = useState("");
  const [paymentBannerDragActive, setPaymentBannerDragActive] = useState(false);
  const [isUploadingPaymentBanner, setIsUploadingPaymentBanner] = useState(false);
  
  // Estados para banner de informações (1200x180)
  const [infoBannerCropOpen, setInfoBannerCropOpen] = useState(false);
  const [infoBannerImageSrc, setInfoBannerImageSrc] = useState("");
  const [infoBannerDragActive, setInfoBannerDragActive] = useState(false);
  const [isUploadingInfoBanner, setIsUploadingInfoBanner] = useState(false);
  
  // Estados para crop da imagem principal
  const [mainImageCropOpen, setMainImageCropOpen] = useState(false);
  const [mainImageSrc, setMainImageSrc] = useState("");
  const [mainImageDragActive, setMainImageDragActive] = useState(false);

  // Estados para galeria de imagens
  const [galleryDragActive, setGalleryDragActive] = useState(false);
  const [galleryCropOpen, setGalleryCropOpen] = useState(false);
  const [galleryPendingImages, setGalleryPendingImages] = useState<Array<{ file: File; dataUrl: string; caption: string }>>([]);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  
  // Estados para edição de imagem existente na galeria
  const [editingGalleryIndex, setEditingGalleryIndex] = useState<number | null>(null);
  const [editGalleryImageSrc, setEditGalleryImageSrc] = useState("");
  const [editGalleryCropOpen, setEditGalleryCropOpen] = useState(false);
  const [isUploadingEditedImage, setIsUploadingEditedImage] = useState(false);
  const [isLoadingEditImage, setIsLoadingEditImage] = useState(false);

  // Função para salvar cronograma diretamente no banco
  const saveScheduleToDatabase = useCallback(async (schedule: typeof formData.daily_schedule) => {
    if (!editingId) return false;
    
    setIsSavingSchedule(true);
    try {
      const { error } = await (supabase as any)
        .from("travel_groups")
        .update({ daily_schedule: schedule })
        .eq("id", editingId);
        
      if (error) throw error;
      
      queryClient.invalidateQueries({ queryKey: ["admin-groups"] });
      return true;
    } catch (error) {
      console.error("Erro ao salvar cronograma:", error);
      toast.error("Erro ao salvar cronograma no banco de dados");
      return false;
    } finally {
      setIsSavingSchedule(false);
    }
  }, [editingId, queryClient]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate("/auth");
    });
  }, [navigate]);

  const { data: groups, isLoading } = useQuery({
    queryKey: ["admin-groups"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("travel_groups")
        .select("*")
        .order("year", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const { error } = await (supabase as any).from("travel_groups").insert([{
        ...data,
        price: data.price ? parseFloat(data.price) : null,
        max_participants: data.max_participants ? parseInt(data.max_participants) : null,
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-groups"] });
      toast.success("Grupo criado com sucesso!");
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => toast.error("Erro ao criar grupo"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof formData }) => {
      const { error } = await (supabase as any)
        .from("travel_groups")
        .update({
          ...data,
          price: data.price ? parseFloat(data.price) : null,
          max_participants: data.max_participants ? parseInt(data.max_participants) : null,
        })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-groups"] });
      toast.success("Grupo atualizado com sucesso!");
      setIsDialogOpen(false);
      resetForm();
    },
    onError: () => toast.error("Erro ao atualizar grupo"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase as any).from("travel_groups").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-groups"] });
      toast.success("Grupo excluído com sucesso!");
    },
    onError: () => toast.error("Erro ao excluir grupo"),
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      image_url: "",
      services_banner_url: "",
      payment_banner_url: "",
      info_banner_url: "",
      year: new Date().getFullYear(),
      price: "",
      max_participants: "",
      status: "open",
      itinerary: "",
      destinations: [],
      included_items: [],
      not_included_items: [],
      daily_schedule: [],
      gallery_images: [],
      testimonials: [],
      installment_options: [],
      installment_has_interest: false,
      installment_entry_percentage: 0,
      installment_entry_value: 0,
      installment_notes: "",
      payment_methods: defaultPaymentMethods,
    });
    setEditingId(null);
    setEditingScheduleIndex(null);
    setNewDestination("");
    setNewIncluded("");
    setNewNotIncluded("");
    setNewGalleryImage({ url: "", caption: "", id: "" });
    setNewSchedule({ day: 1, title: "", description: "" });
    setNewTestimonial({ participant_name: "", caravan_name: "", location: "", youtube_url: "", show_on_home: false });
    setNewInstallment({ parcelas: "", valor: "" });
  };

  const handleEdit = (group: any) => {
    const scheduleData = group.daily_schedule || [];
    setFormData({
      title: group.title,
      description: group.description || "",
      image_url: group.image_url || "",
      services_banner_url: group.services_banner_url || "",
      payment_banner_url: group.payment_banner_url || "",
      info_banner_url: group.info_banner_url || "",
      year: group.year,
      price: group.price?.toString() || "",
      max_participants: group.max_participants?.toString() || "",
      status: group.status,
      itinerary: group.itinerary || "",
      destinations: group.destinations || [],
      included_items: group.included_items || [],
      not_included_items: group.not_included_items || [],
      daily_schedule: scheduleData,
      gallery_images: group.gallery_images || [],
      testimonials: group.testimonials || [],
      installment_options: group.installment_options || [],
      installment_has_interest: group.installment_has_interest || false,
      installment_entry_percentage: group.installment_entry_percentage || 0,
      installment_entry_value: group.installment_entry_value || 0,
      installment_notes: group.installment_notes || "",
      payment_methods: group.payment_methods || defaultPaymentMethods,
    });
    setEditingId(group.id);
    setEditingScheduleIndex(null);
    // Calcular próximo dia baseado nos dados existentes
    const maxDay = scheduleData.reduce((max: number, s: any) => Math.max(max, s.day || 0), 0);
    setNewSchedule({ day: maxDay + 1, title: "", description: "" });
    setNewInstallment({ parcelas: "", valor: "" });
    setIsDialogOpen(true);
  };

  // Função para atualizar forma de pagamento
  const updatePaymentMethod = (index: number, field: string, value: any) => {
    const updated = [...formData.payment_methods];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, payment_methods: updated });
  };

  // Funções para gerenciar opções de parcelamento
  const addInstallment = () => {
    if (newInstallment.parcelas && newInstallment.valor) {
      const parcelas = parseInt(newInstallment.parcelas);
      const valor = parseFloat(newInstallment.valor);
      setFormData({
        ...formData,
        installment_options: [
          ...formData.installment_options,
          { parcelas, valor, descricao: `${parcelas}x de R$ ${valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` }
        ].sort((a, b) => b.parcelas - a.parcelas)
      });
      setNewInstallment({ parcelas: "", valor: "" });
    }
  };

  const removeInstallment = (index: number) => {
    setFormData({
      ...formData,
      installment_options: formData.installment_options.filter((_, i) => i !== index)
    });
  };

  const calculateInstallments = () => {
    const price = parseFloat(formData.price);
    if (!price) {
      toast.error("Informe o preço primeiro para calcular o parcelamento");
      return;
    }
    
    // Calcula o valor base descontando a entrada
    const entryValue = formData.installment_entry_value || 0;
    const basePrice = price - entryValue;
    
    if (basePrice <= 0) {
      toast.error("O valor da entrada não pode ser maior ou igual ao preço total");
      return;
    }
    
    const options = [
      { parcelas: 12, valor: basePrice / 12, descricao: `12x de R$ ${(basePrice / 12).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` },
      { parcelas: 10, valor: basePrice / 10, descricao: `10x de R$ ${(basePrice / 10).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` },
      { parcelas: 6, valor: basePrice / 6, descricao: `6x de R$ ${(basePrice / 6).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` },
    ];
    
    setFormData({ ...formData, installment_options: options });
    
    if (entryValue > 0) {
      toast.success(`Parcelamento calculado (valor base: R$ ${basePrice.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} após entrada)`);
    } else {
      toast.success("Parcelamento calculado automaticamente");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate({ id: editingId, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  // Usar utilitários de imagem do lib/imageUtils.ts
  const handleValidateImageFile = (file: File): boolean => {
    const result = validateImageFile(file, 10);
    if (!result.valid && result.error) {
      toast.error(result.error);
      return false;
    }
    return true;
  };

  // Handlers para imagem principal
  const handleMainImageFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;
    
    const dataUrl = await fileToDataUrl(file);
    setMainImageSrc(dataUrl);
    setMainImageCropOpen(true);
    e.target.value = '';
  };

  const handleMainImageDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setMainImageDragActive(false);
    
    const file = e.dataTransfer.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;
    
    const dataUrl = await fileToDataUrl(file);
    setMainImageSrc(dataUrl);
    setMainImageCropOpen(true);
  };

  const handleMainImageCropComplete = async (croppedBlob: Blob) => {
    setIsUploadingMainImage(true);

    try {
      // Comprimir imagem antes do upload
      const compressedBlob = await compressImage(croppedBlob, 1920, 0.85);
      
      const fileName = `${Math.random().toString(36).substring(2)}.jpg`;
      const filePath = `group-main/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('travel-images')
        .upload(filePath, compressedBlob, {
          contentType: 'image/jpeg',
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('travel-images')
        .getPublicUrl(filePath);

      setFormData({ ...formData, image_url: publicUrl });
      toast.success('Imagem carregada com sucesso!');
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast.error('Erro ao fazer upload da imagem');
    } finally {
      setIsUploadingMainImage(false);
      setMainImageSrc("");
    }
  };

  // Handlers para banner
  const handleBannerFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;

    const dataUrl = await fileToDataUrl(file);
    setBannerImageSrc(dataUrl);
    setBannerCropOpen(true);
    e.target.value = '';
  };

  const handleBannerDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setBannerDragActive(false);
    
    const file = e.dataTransfer.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;
    
    const dataUrl = await fileToDataUrl(file);
    setBannerImageSrc(dataUrl);
    setBannerCropOpen(true);
  };

  const handleBannerCropComplete = async (croppedBlob: Blob) => {
    setIsUploadingBanner(true);

    try {
      // Comprimir imagem antes do upload
      const compressedBlob = await compressImage(croppedBlob, 1200, 0.85);
      
      const fileName = `${Math.random().toString(36).substring(2)}.jpg`;
      const filePath = `banners/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('travel-images')
        .upload(filePath, compressedBlob, {
          contentType: 'image/jpeg',
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('travel-images')
        .getPublicUrl(filePath);

      setFormData({ ...formData, services_banner_url: publicUrl });
      toast.success('Banner carregado com sucesso!');
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast.error('Erro ao fazer upload do banner');
    } finally {
      setIsUploadingBanner(false);
      setBannerImageSrc("");
    }
  };

  // Handlers para banner de pagamento (16:9 - 1920x1080)
  const handlePaymentBannerFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;
    const dataUrl = await fileToDataUrl(file);
    setPaymentBannerImageSrc(dataUrl);
    setPaymentBannerCropOpen(true);
    e.target.value = '';
  };

  const handlePaymentBannerDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setPaymentBannerDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;
    const dataUrl = await fileToDataUrl(file);
    setPaymentBannerImageSrc(dataUrl);
    setPaymentBannerCropOpen(true);
  };

  const handlePaymentBannerCropComplete = async (croppedBlob: Blob) => {
    setIsUploadingPaymentBanner(true);
    try {
      const compressedBlob = await compressImage(croppedBlob, 1920, 0.85);
      const fileName = `${Math.random().toString(36).substring(2)}.jpg`;
      const filePath = `banners/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('travel-images').upload(filePath, compressedBlob, { contentType: 'image/jpeg' });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('travel-images').getPublicUrl(filePath);
      setFormData({ ...formData, payment_banner_url: publicUrl });
      toast.success('Banner carregado com sucesso!');
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast.error('Erro ao fazer upload do banner');
    } finally {
      setIsUploadingPaymentBanner(false);
      setPaymentBannerImageSrc("");
    }
  };

  // Handlers para banner de informações (1200x180)
  const handleInfoBannerFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;
    const dataUrl = await fileToDataUrl(file);
    setInfoBannerImageSrc(dataUrl);
    setInfoBannerCropOpen(true);
    e.target.value = '';
  };

  const handleInfoBannerDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setInfoBannerDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !handleValidateImageFile(file)) return;
    const dataUrl = await fileToDataUrl(file);
    setInfoBannerImageSrc(dataUrl);
    setInfoBannerCropOpen(true);
  };

  const handleInfoBannerCropComplete = async (croppedBlob: Blob) => {
    setIsUploadingInfoBanner(true);
    try {
      const compressedBlob = await compressImage(croppedBlob, 1200, 0.85);
      const fileName = `${Math.random().toString(36).substring(2)}.jpg`;
      const filePath = `banners/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('travel-images').upload(filePath, compressedBlob, { contentType: 'image/jpeg' });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('travel-images').getPublicUrl(filePath);
      setFormData({ ...formData, info_banner_url: publicUrl });
      toast.success('Banner carregado com sucesso!');
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast.error('Erro ao fazer upload do banner');
    } finally {
      setIsUploadingInfoBanner(false);
      setInfoBannerImageSrc("");
    }
  };

  // Handlers para galeria de múltiplas imagens
  const handleGalleryFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    
    const validFiles: Array<{ file: File; dataUrl: string; caption: string }> = [];
    
    for (const file of files) {
      if (handleValidateImageFile(file)) {
        const dataUrl = await fileToDataUrl(file);
        validFiles.push({ file, dataUrl, caption: "" });
      }
    }
    
    if (validFiles.length > 0) {
      setGalleryPendingImages(validFiles);
      setGalleryCropOpen(true);
    }
    
    e.target.value = '';
  };

  const handleGalleryDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setGalleryDragActive(false);
    
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length === 0) return;
    
    const validFiles: Array<{ file: File; dataUrl: string; caption: string }> = [];
    
    for (const file of files) {
      if (handleValidateImageFile(file)) {
        const dataUrl = await fileToDataUrl(file);
        validFiles.push({ file, dataUrl, caption: "" });
      }
    }
    
    if (validFiles.length > 0) {
      setGalleryPendingImages(validFiles);
      setGalleryCropOpen(true);
    }
  };

  const handleGalleryCropComplete = async (croppedImages: Array<{ blob: Blob; caption: string }>) => {
    setIsUploadingGallery(true);
    
    try {
      const newImages: Array<{ url: string; caption: string; id: string }> = [];
      
      for (const { blob, caption } of croppedImages) {
        // Comprimir imagem antes do upload
        const compressedBlob = await compressImage(blob, 1200, 0.85);
        
        const fileName = `${Math.random().toString(36).substring(2)}.jpg`;
        const filePath = `gallery/${fileName}`;
        
        const { error: uploadError } = await supabase.storage
          .from('travel-images')
          .upload(filePath, compressedBlob, {
            contentType: 'image/jpeg',
          });
        
        if (uploadError) throw uploadError;
        
        const { data: { publicUrl } } = supabase.storage
          .from('travel-images')
          .getPublicUrl(filePath);
        
        newImages.push({
          url: publicUrl,
          caption: caption,
          id: `img-${Date.now()}-${Math.random().toString(36).substring(2)}`
        });
      }
      
      setFormData({
        ...formData,
        gallery_images: [...formData.gallery_images, ...newImages]
      });
      
      toast.success(`${newImages.length} imagem(ns) carregada(s) com sucesso!`);
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast.error('Erro ao fazer upload das imagens');
    } finally {
      setIsUploadingGallery(false);
      setGalleryPendingImages([]);
    }
  };

  // Handler para editar imagem existente na galeria
  const handleEditGalleryImage = async (index: number) => {
    const img = formData.gallery_images[index];
    if (!img) return;
    
    setEditingGalleryIndex(index);
    setIsLoadingEditImage(true);
    
    try {
      // Carregar imagem existente como data URL para o crop
      const response = await fetch(img.url);
      const blob = await response.blob();
      const dataUrl = await fileToDataUrl(new File([blob], 'image.jpg', { type: blob.type }));
      
      setEditGalleryImageSrc(dataUrl);
      setEditGalleryCropOpen(true);
    } catch (error) {
      console.error('Erro ao carregar imagem:', error);
      toast.error('Erro ao carregar imagem para edição');
      setEditingGalleryIndex(null);
    } finally {
      setIsLoadingEditImage(false);
    }
  };

  const handleEditGalleryCropComplete = async (croppedBlob: Blob) => {
    if (editingGalleryIndex === null) return;
    
    setIsUploadingEditedImage(true);
    
    try {
      // Comprimir imagem antes do upload
      const compressedBlob = await compressImage(croppedBlob, 1200, 0.85);
      
      const fileName = `${Math.random().toString(36).substring(2)}.jpg`;
      const filePath = `gallery/${fileName}`;
      
      const { error: uploadError } = await supabase.storage
        .from('travel-images')
        .upload(filePath, compressedBlob, {
          contentType: 'image/jpeg',
        });
      
      if (uploadError) throw uploadError;
      
      const { data: { publicUrl } } = supabase.storage
        .from('travel-images')
        .getPublicUrl(filePath);
      
      // Atualizar a imagem no array
      const updatedImages = [...formData.gallery_images];
      updatedImages[editingGalleryIndex] = {
        ...updatedImages[editingGalleryIndex],
        url: publicUrl
      };
      
      setFormData({ ...formData, gallery_images: updatedImages });
      toast.success('Imagem atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      toast.error('Erro ao atualizar imagem');
    } finally {
      setIsUploadingEditedImage(false);
      setEditingGalleryIndex(null);
      setEditGalleryImageSrc("");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/admin")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <h1 className="text-xl font-bold">Gerenciar Grupos de Viagem</h1>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Grupos de Viagem</CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Novo Grupo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingId ? "Editar Grupo" : "Novo Grupo"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid w-full grid-cols-5">
                      <TabsTrigger value="basic">Básico</TabsTrigger>
                      <TabsTrigger value="content">Conteúdo</TabsTrigger>
                      <TabsTrigger value="schedule">Roteiro da Viagem</TabsTrigger>
                      <TabsTrigger value="gallery">Galeria</TabsTrigger>
                      <TabsTrigger value="testimonials">Depoimentos</TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="space-y-4 mt-4">
                      <div>
                        <Label htmlFor="title">Título</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="description">Descrição</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          rows={3}
                        />
                      </div>
                      <div>
                        <Label htmlFor="image_url">Imagem Principal</Label>
                        <div className="space-y-2">
                          <Input
                            id="image_url"
                            placeholder="URL da imagem (opcional)"
                            value={formData.image_url}
                            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                          />
                          {/* Área de Drop para imagem principal */}
                          <div
                            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
                              mainImageDragActive 
                                ? "border-primary bg-primary/10" 
                                : "border-muted-foreground/30 hover:border-primary/50"
                            }`}
                            onDragOver={(e) => { e.preventDefault(); setMainImageDragActive(true); }}
                            onDragLeave={() => setMainImageDragActive(false)}
                            onDrop={handleMainImageDrop}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleMainImageFileSelect}
                              className="hidden"
                              id="main-image-upload"
                            />
                            <div className="flex flex-col items-center gap-2">
                              {isUploadingMainImage ? (
                                <>
                                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Enviando...</p>
                                </>
                              ) : (
                                <>
                                  <Crop className="h-8 w-8 text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">
                                    Arraste uma imagem aqui ou
                                  </p>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => document.getElementById('main-image-upload')?.click()}
                                  >
                                    Selecione um arquivo
                                  </Button>
                                  <p className="text-xs text-muted-foreground">
                                    Dimensões recomendadas: 1920x1080px (16:9)
                                  </p>
                                </>
                              )}
                            </div>
                          </div>
                          {formData.image_url && (
                            <div className="relative aspect-video rounded-lg overflow-hidden border">
                              <img
                                src={formData.image_url}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-6 w-6"
                                onClick={() => setFormData({ ...formData, image_url: "" })}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="services_banner_url">Banner Serviços Incluídos</Label>
                        <div className="space-y-2">
                          <Input
                            id="services_banner_url"
                            placeholder="URL do banner de serviços incluídos"
                            value={formData.services_banner_url}
                            onChange={(e) => setFormData({ ...formData, services_banner_url: e.target.value })}
                          />
                          {/* Área de Drop para banner */}
                          <div
                            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
                              bannerDragActive 
                                ? "border-primary bg-primary/10" 
                                : "border-muted-foreground/30 hover:border-primary/50"
                            }`}
                            onDragOver={(e) => { e.preventDefault(); setBannerDragActive(true); }}
                            onDragLeave={() => setBannerDragActive(false)}
                            onDrop={handleBannerDrop}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleBannerFileSelect}
                              className="hidden"
                              id="banner-upload"
                            />
                            <div className="flex flex-col items-center gap-2">
                              {isUploadingBanner ? (
                                <>
                                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Enviando...</p>
                                </>
                              ) : (
                                <>
                                  <Crop className="h-8 w-8 text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">
                                    Arraste uma imagem aqui ou
                                  </p>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => document.getElementById('banner-upload')?.click()}
                                  >
                                    Selecione um arquivo
                                  </Button>
                                  <p className="text-xs text-muted-foreground">
                                    Dimensões: 1200x180px (banner horizontal)
                                  </p>
                                </>
                              )}
                            </div>
                          </div>
                          {formData.services_banner_url && (
                            <div className="relative rounded-lg overflow-hidden border" style={{ maxHeight: '180px' }}>
                              <img
                                src={formData.services_banner_url}
                                alt="Preview Banner Serviços"
                                className="w-full h-auto object-cover"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-6 w-6"
                                onClick={() => setFormData({ ...formData, services_banner_url: "" })}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="year">Ano</Label>
                          <Input
                            id="year"
                            type="number"
                            value={formData.year}
                            onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="price">Preço</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                          />
                        </div>
                      </div>

                      {/* Opções de Parcelamento */}
                      <div className="space-y-4 border rounded-lg p-4 bg-secondary/20">
                        <div className="flex items-center justify-between">
                          <Label className="text-base font-semibold">Opções de Parcelamento</Label>
                          <Button 
                            type="button"
                            variant="outline" 
                            size="sm"
                            onClick={calculateInstallments}
                            disabled={!formData.price}
                          >
                            Calcular Automático (6x, 10x, 12x)
                          </Button>
                        </div>

                        {/* Toggle de juros */}
                        <div className="flex items-center justify-between p-3 bg-background rounded-md border">
                          <div className="flex flex-col">
                            <Label htmlFor="has-interest" className="text-sm font-medium">Parcelamento com juros?</Label>
                            <span className="text-xs text-muted-foreground">
                              {formData.installment_has_interest ? "Será exibido 'com juros'" : "Será exibido 'sem juros'"}
                            </span>
                          </div>
                          <Switch
                            id="has-interest"
                            checked={formData.installment_has_interest}
                            onCheckedChange={(checked) => setFormData({ ...formData, installment_has_interest: checked })}
                          />
                        </div>

                        {/* Opção de entrada */}
                        <div className="p-3 bg-background rounded-md border space-y-3">
                          <Label className="text-sm font-medium">Entrada (opcional)</Label>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label htmlFor="entry-percentage" className="text-xs text-muted-foreground">Percentual (%)</Label>
                              <Input
                                id="entry-percentage"
                                type="number"
                                min="0"
                                max="100"
                                step="1"
                                placeholder="Ex: 20"
                                value={formData.installment_entry_percentage || ""}
                                onChange={(e) => {
                                  const percentage = parseFloat(e.target.value) || 0;
                                  const price = parseFloat(formData.price) || 0;
                                  const entryValue = (price * percentage) / 100;
                                  setFormData({ 
                                    ...formData, 
                                    installment_entry_percentage: percentage,
                                    installment_entry_value: entryValue
                                  });
                                }}
                              />
                            </div>
                            <div>
                              <Label htmlFor="entry-value" className="text-xs text-muted-foreground">Valor (R$)</Label>
                              <Input
                                id="entry-value"
                                type="number"
                                step="0.01"
                                placeholder="Calculado automaticamente"
                                value={formData.installment_entry_value || ""}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  const price = parseFloat(formData.price) || 0;
                                  const percentage = price > 0 ? (value / price) * 100 : 0;
                                  setFormData({ 
                                    ...formData, 
                                    installment_entry_value: value,
                                    installment_entry_percentage: percentage
                                  });
                                }}
                              />
                            </div>
                          </div>
                          {formData.installment_entry_percentage > 0 && (
                            <p className="text-xs text-muted-foreground">
                              Entrada de {formData.installment_entry_percentage.toFixed(0)}% = R$ {formData.installment_entry_value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </p>
                          )}
                        </div>
                        
                        {/* Lista de parcelas existentes */}
                        {formData.installment_options.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {formData.installment_options.map((option, index) => (
                              <div key={index} className="bg-primary/10 border border-primary/30 px-3 py-2 rounded-md flex items-center gap-2">
                                <span className="text-sm font-medium">{option.parcelas}x de R$ {option.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                                <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => removeInstallment(index)} />
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {/* Adicionar nova opção manual */}
                        <div className="flex gap-2 items-end">
                          <div className="flex-1">
                            <Label htmlFor="new-parcelas" className="text-xs">Nº Parcelas</Label>
                            <Input
                              id="new-parcelas"
                              type="number"
                              min="1"
                              placeholder="Ex: 12"
                              value={newInstallment.parcelas}
                              onChange={(e) => setNewInstallment({...newInstallment, parcelas: e.target.value})}
                            />
                          </div>
                          <div className="flex-1">
                            <Label htmlFor="new-valor" className="text-xs">Valor da Parcela (R$)</Label>
                            <Input
                              id="new-valor"
                              type="number"
                              step="0.01"
                              placeholder="Ex: 1491.67"
                              value={newInstallment.valor}
                              onChange={(e) => setNewInstallment({...newInstallment, valor: e.target.value})}
                            />
                          </div>
                          <Button type="button" onClick={addInstallment} disabled={!newInstallment.parcelas || !newInstallment.valor}>
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Campo de observações do parcelamento */}
                        <div>
                          <Label htmlFor="installment-notes" className="text-xs">Observações/Condições Especiais</Label>
                          <Textarea
                            id="installment-notes"
                            placeholder="Ex: Parcelamento válido até 30/06. Consulte outras condições especiais."
                            value={formData.installment_notes}
                            onChange={(e) => setFormData({ ...formData, installment_notes: e.target.value })}
                            rows={2}
                          />
                        </div>
                      </div>

                      {/* Banner após Roteiro (16:9 - 1920x1080) */}
                      <div className="space-y-4 border rounded-lg p-4 bg-secondary/20">
                        <Label className="text-base font-semibold">Banner (após o roteiro)</Label>
                        <p className="text-xs text-muted-foreground">Banner exibido após o roteiro da viagem. Dimensões recomendadas: 1920x1080px (16:9).</p>
                        <div className="space-y-2">
                          <div
                            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
                              paymentBannerDragActive 
                                ? "border-primary bg-primary/10" 
                                : "border-muted-foreground/30 hover:border-primary/50"
                            }`}
                            onDragOver={(e) => { e.preventDefault(); setPaymentBannerDragActive(true); }}
                            onDragLeave={() => setPaymentBannerDragActive(false)}
                            onDrop={handlePaymentBannerDrop}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePaymentBannerFileSelect}
                              className="hidden"
                              id="payment-banner-upload"
                            />
                            <div className="flex flex-col items-center gap-2">
                              {isUploadingPaymentBanner ? (
                                <>
                                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Enviando...</p>
                                </>
                              ) : (
                                <>
                                  <Crop className="h-8 w-8 text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Arraste uma imagem aqui ou</p>
                                  <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('payment-banner-upload')?.click()}>
                                    Selecione um arquivo
                                  </Button>
                                  <p className="text-xs text-muted-foreground">Dimensões: 1920x1080px (16:9)</p>
                                </>
                              )}
                            </div>
                          </div>
                          {formData.payment_banner_url && (
                            <div className="relative rounded-lg overflow-hidden border">
                              <img src={formData.payment_banner_url} alt="Preview Banner" className="w-full h-auto object-cover" />
                              <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => setFormData({ ...formData, payment_banner_url: "" })}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Banner Informações Importantes (1200x180) */}
                      <div className="space-y-4 border rounded-lg p-4 bg-secondary/20">
                        <Label className="text-base font-semibold">Banner Informações Importantes</Label>
                        <p className="text-xs text-muted-foreground">Banner horizontal para a seção de informações importantes. Dimensões recomendadas: 1200x180px.</p>
                        <div className="space-y-2">
                          <div
                            className={`border-2 border-dashed rounded-lg p-4 text-center transition-colors ${
                              infoBannerDragActive 
                                ? "border-primary bg-primary/10" 
                                : "border-muted-foreground/30 hover:border-primary/50"
                            }`}
                            onDragOver={(e) => { e.preventDefault(); setInfoBannerDragActive(true); }}
                            onDragLeave={() => setInfoBannerDragActive(false)}
                            onDrop={handleInfoBannerDrop}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleInfoBannerFileSelect}
                              className="hidden"
                              id="info-banner-upload"
                            />
                            <div className="flex flex-col items-center gap-2">
                              {isUploadingInfoBanner ? (
                                <>
                                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Enviando...</p>
                                </>
                              ) : (
                                <>
                                  <Crop className="h-8 w-8 text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Arraste uma imagem aqui ou</p>
                                  <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('info-banner-upload')?.click()}>
                                    Selecione um arquivo
                                  </Button>
                                  <p className="text-xs text-muted-foreground">Dimensões: 1200x180px (banner horizontal)</p>
                                </>
                              )}
                            </div>
                          </div>
                          {formData.info_banner_url && (
                            <div className="relative rounded-lg overflow-hidden border" style={{ maxHeight: '180px' }}>
                              <img src={formData.info_banner_url} alt="Preview Banner Info" className="w-full h-auto object-cover" />
                              <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => setFormData({ ...formData, info_banner_url: "" })}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="max_participants">Máx. Participantes</Label>
                          <Input
                            id="max_participants"
                            type="number"
                            placeholder="Ex: 40"
                            value={formData.max_participants}
                            onChange={(e) => setFormData({ ...formData, max_participants: e.target.value })}
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="status">Status</Label>
                        <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="open">Aberto</SelectItem>
                            <SelectItem value="closed">Fechado</SelectItem>
                            <SelectItem value="full">Lotado</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="itinerary">Roteiro Resumido</Label>
                        <ReactQuill
                          theme="snow"
                          value={formData.itinerary}
                          onChange={(value) => setFormData({ ...formData, itinerary: value })}
                          modules={{
                            toolbar: [
                              [{ header: [1, 2, 3, false] }],
                              ['bold', 'italic', 'underline', 'strike'],
                              [{ list: 'ordered' }, { list: 'bullet' }],
                              ['link'],
                              [{ color: [] }, { background: [] }],
                              [{ align: [] }],
                              ['clean']
                            ]
                          }}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="content" className="space-y-4 mt-4">
                      <div>
                        <Label>Destinos</Label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            placeholder="Adicionar destino"
                            value={newDestination}
                            onChange={(e) => setNewDestination(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newDestination.trim()) {
                                  setFormData({ ...formData, destinations: [...formData.destinations, newDestination.trim()] });
                                  setNewDestination("");
                                }
                              }
                            }}
                          />
                          <Button type="button" onClick={() => {
                            if (newDestination.trim()) {
                              setFormData({ ...formData, destinations: [...formData.destinations, newDestination.trim()] });
                              setNewDestination("");
                            }
                          }}>Adicionar</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {formData.destinations.map((dest, idx) => (
                            <div key={idx} className="bg-secondary px-3 py-1 rounded-md flex items-center gap-2">
                              <span className="text-sm">{dest}</span>
                              <X className="h-3 w-3 cursor-pointer" onClick={() => {
                                setFormData({ ...formData, destinations: formData.destinations.filter((_, i) => i !== idx) });
                              }} />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label>Itens Inclusos</Label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            placeholder="Adicionar item incluso"
                            value={newIncluded}
                            onChange={(e) => setNewIncluded(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newIncluded.trim()) {
                                  setFormData({ ...formData, included_items: [...formData.included_items, newIncluded.trim()] });
                                  setNewIncluded("");
                                }
                              }
                            }}
                          />
                          <Button type="button" onClick={() => {
                            if (newIncluded.trim()) {
                              setFormData({ ...formData, included_items: [...formData.included_items, newIncluded.trim()] });
                              setNewIncluded("");
                            }
                          }}>Adicionar</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {formData.included_items.map((item, idx) => (
                            <div key={idx} className="bg-secondary px-3 py-1 rounded-md flex items-center gap-2">
                              <span className="text-sm">{item}</span>
                              <X className="h-3 w-3 cursor-pointer" onClick={() => {
                                setFormData({ ...formData, included_items: formData.included_items.filter((_, i) => i !== idx) });
                              }} />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label>Itens NÃO Inclusos</Label>
                        <div className="flex gap-2 mb-2">
                          <Input
                            placeholder="Adicionar item não incluso"
                            value={newNotIncluded}
                            onChange={(e) => setNewNotIncluded(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (newNotIncluded.trim()) {
                                  setFormData({ ...formData, not_included_items: [...formData.not_included_items, newNotIncluded.trim()] });
                                  setNewNotIncluded("");
                                }
                              }
                            }}
                          />
                          <Button type="button" onClick={() => {
                            if (newNotIncluded.trim()) {
                              setFormData({ ...formData, not_included_items: [...formData.not_included_items, newNotIncluded.trim()] });
                              setNewNotIncluded("");
                            }
                          }}>Adicionar</Button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {formData.not_included_items.map((item, idx) => (
                            <div key={idx} className="bg-secondary px-3 py-1 rounded-md flex items-center gap-2">
                              <span className="text-sm">{item}</span>
                              <X className="h-3 w-3 cursor-pointer" onClick={() => {
                                setFormData({ ...formData, not_included_items: formData.not_included_items.filter((_, i) => i !== idx) });
                              }} />
                            </div>
                          ))}
                        </div>
                      </div>

                    </TabsContent>

                    <TabsContent value="schedule" className="space-y-4 mt-4">
                      <div>
                        <Label>{editingScheduleIndex !== null ? "Editando Dia do Cronograma" : "Adicionar Dia ao Cronograma"}</Label>
                        <div 
                          ref={scheduleFormRef}
                          className={`space-y-2 mb-4 p-4 border rounded-lg ${editingScheduleIndex !== null ? 'border-primary bg-primary/5' : ''}`}
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <Label htmlFor="schedule-day">Número do Dia</Label>
                              <Input
                                id="schedule-day"
                                type="number"
                                min="1"
                                placeholder="Dia"
                                value={newSchedule.day || ''}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setNewSchedule({ ...newSchedule, day: value === '' ? 0 : parseInt(value) });
                                }}
                              />
                            </div>
                            <div>
                              <Label htmlFor="schedule-title">Título do Dia</Label>
                              <Input
                                id="schedule-title"
                                placeholder="Ex: Chegada a Jerusalém"
                                value={newSchedule.title}
                                onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })}
                              />
                            </div>
                          </div>
                          <div>
                            <Label>Descrição das atividades</Label>
                            <ReactQuill
                              theme="snow"
                              value={newSchedule.description}
                              onChange={(value) => setNewSchedule({ ...newSchedule, description: value })}
                              modules={{
                                toolbar: [
                                  [{ header: [1, 2, 3, false] }],
                                  ['bold', 'italic', 'underline', 'strike'],
                                  [{ list: 'ordered' }, { list: 'bullet' }],
                                  ['link'],
                                  [{ color: [] }, { background: [] }],
                                  [{ align: [] }],
                                  ['clean']
                                ]
                              }}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              type="button" 
                              disabled={isSavingSchedule}
                              onClick={async () => {
                                // Validação robusta
                                if (!newSchedule.title.trim()) {
                                  toast.error("Preencha o título do dia");
                                  return;
                                }
                                if (!newSchedule.day || isNaN(newSchedule.day) || newSchedule.day <= 0) {
                                  toast.error("Informe um número de dia válido (maior que 0)");
                                  return;
                                }

                                let newScheduleData: typeof formData.daily_schedule;

                                if (editingScheduleIndex !== null) {
                                  // Editar dia existente
                                  const updatedSchedule = [...formData.daily_schedule];
                                  updatedSchedule[editingScheduleIndex] = { ...newSchedule };
                                  newScheduleData = updatedSchedule.sort((a, b) => a.day - b.day);
                                } else {
                                  // Adicionar novo dia
                                  newScheduleData = [...formData.daily_schedule, { ...newSchedule }].sort((a, b) => a.day - b.day);
                                }

                                // Salvar no banco de dados
                                const saved = await saveScheduleToDatabase(newScheduleData);
                                
                                if (saved) {
                                  setFormData({ 
                                    ...formData, 
                                    daily_schedule: newScheduleData
                                  });
                                  
                                  if (editingScheduleIndex !== null) {
                                    setEditingScheduleIndex(null);
                                    toast.success("Dia atualizado e salvo no banco!");
                                  } else {
                                    toast.success("Dia adicionado e salvo no banco!");
                                  }
                                  
                                  // Calcular próximo dia corretamente
                                  const maxDay = newScheduleData.reduce((max, s) => Math.max(max, s.day || 0), 0);
                                  setNewSchedule({ day: maxDay + 1, title: "", description: "" });
                                }
                              }}
                            >
                              {isSavingSchedule ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Salvando...
                                </>
                              ) : (
                                editingScheduleIndex !== null ? "Salvar Alterações" : "Adicionar Dia"
                              )}
                            </Button>
                            {editingScheduleIndex !== null && (
                              <Button 
                                type="button" 
                                variant="outline" 
                                disabled={isSavingSchedule}
                                onClick={() => {
                                  setEditingScheduleIndex(null);
                                  const maxDay = formData.daily_schedule.reduce((max, s) => Math.max(max, s.day || 0), 0);
                                  setNewSchedule({ day: maxDay + 1, title: "", description: "" });
                                }}
                              >
                                Cancelar Edição
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        {formData.daily_schedule.length > 0 && (
                          <div className="mb-2 flex items-center justify-between">
                            <Label className="text-sm text-muted-foreground">
                              {formData.daily_schedule.length} dia(s) no cronograma
                            </Label>
                            <span className="text-xs text-muted-foreground">
                              Arraste para reordenar
                            </span>
                          </div>
                        )}
                        
                        <DndContext
                          sensors={sensors}
                          collisionDetection={closestCenter}
                          onDragEnd={async (event: DragEndEvent) => {
                            const { active, over } = event;
                            if (over && active.id !== over.id) {
                              const oldIndex = formData.daily_schedule.findIndex((_, idx) => `schedule-${idx}` === active.id);
                              const newIndex = formData.daily_schedule.findIndex((_, idx) => `schedule-${idx}` === over.id);
                              const reorderedSchedule = arrayMove(formData.daily_schedule, oldIndex, newIndex);
                              
                              // Atualizar estado local imediatamente
                              setFormData({ ...formData, daily_schedule: reorderedSchedule });
                              
                              // Reset editing if reordering
                              if (editingScheduleIndex !== null) {
                                setEditingScheduleIndex(null);
                                const maxDay = reorderedSchedule.reduce((max, s) => Math.max(max, s.day || 0), 0);
                                setNewSchedule({ day: maxDay + 1, title: "", description: "" });
                              }
                              
                              // Salvar reordenação no banco
                              const saved = await saveScheduleToDatabase(reorderedSchedule);
                              if (saved) {
                                toast.success("Ordem do cronograma salva!");
                              }
                            }
                          }}
                        >
                          <SortableContext
                            items={formData.daily_schedule.map((_, idx) => `schedule-${idx}`)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="space-y-2">
                              {formData.daily_schedule.map((schedule, idx) => (
                                <SortableScheduleItem
                                  key={`schedule-${idx}`}
                                  id={`schedule-${idx}`}
                                  schedule={schedule}
                                  isEditing={editingScheduleIndex === idx}
                                  onEdit={() => {
                                    setNewSchedule({ ...schedule });
                                    setEditingScheduleIndex(idx);
                                    // Scroll automático para o formulário de edição
                                    setTimeout(() => {
                                      scheduleFormRef.current?.scrollIntoView({ 
                                        behavior: 'smooth', 
                                        block: 'start' 
                                      });
                                    }, 100);
                                  }}
                                  onRemove={() => {
                                    setScheduleToRemove(idx);
                                  }}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      </div>
                    </TabsContent>

                    <TabsContent value="gallery" className="space-y-4 mt-4">
                      <div>
                        <Label>Imagens da Galeria</Label>
                        
                        {/* Área de drop para múltiplas imagens */}
                        <div className="mb-4">
                          <div
                            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                              galleryDragActive 
                                ? "border-primary bg-primary/10" 
                                : "border-muted-foreground/30 hover:border-primary/50"
                            }`}
                            onDragOver={(e) => { e.preventDefault(); setGalleryDragActive(true); }}
                            onDragLeave={() => setGalleryDragActive(false)}
                            onDrop={handleGalleryDrop}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={handleGalleryFilesSelect}
                              className="hidden"
                              id="gallery-images-upload"
                            />
                            <div className="flex flex-col items-center gap-2">
                              {isUploadingGallery ? (
                                <>
                                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">Enviando imagens...</p>
                                </>
                              ) : (
                                <>
                                  <Images className="h-8 w-8 text-muted-foreground" />
                                  <p className="text-sm text-muted-foreground">
                                    Arraste várias imagens aqui ou
                                  </p>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => document.getElementById('gallery-images-upload')?.click()}
                                  >
                                    <Crop className="h-4 w-4 mr-2" />
                                    Selecione arquivos
                                  </Button>
                                  <p className="text-xs text-muted-foreground">
                                    Dimensões recomendadas: 1200x900px (4:3) • Máx. 10MB por imagem
                                  </p>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Ou adicionar por URL */}
                        <div className="mb-4">
                          <Label className="text-sm text-muted-foreground mb-2 block">Ou adicionar por URL</Label>
                          <div className="space-y-2 p-4 border rounded-lg">
                            <Input
                              placeholder="URL da imagem"
                              value={newGalleryImage.url}
                              onChange={(e) => setNewGalleryImage({ ...newGalleryImage, url: e.target.value })}
                            />
                            <Input
                              placeholder="Legenda da imagem"
                              value={newGalleryImage.caption}
                              onChange={(e) => setNewGalleryImage({ ...newGalleryImage, caption: e.target.value })}
                            />
                            <Button type="button" onClick={() => {
                              if (newGalleryImage.url.trim()) {
                                setFormData({ 
                                  ...formData, 
                                  gallery_images: [...formData.gallery_images, { 
                                    url: newGalleryImage.url.trim(), 
                                    caption: newGalleryImage.caption.trim(),
                                    id: `img-${Date.now()}`
                                  }] 
                                });
                                setNewGalleryImage({ url: "", caption: "", id: "" });
                              }
                            }} className="w-full">Adicionar Imagem</Button>
                          </div>
                        </div>

                        {/* Contador de imagens */}
                        {formData.gallery_images.length > 0 && (
                          <div className="mb-2 flex items-center justify-between">
                            <Label className="text-sm text-muted-foreground">
                              {formData.gallery_images.length} imagem(ns) na galeria
                            </Label>
                            <span className="text-xs text-muted-foreground">
                              Arraste para reordenar
                            </span>
                          </div>
                        )}

                        {/* Grid de imagens com drag and drop */}
                        <DndContext
                          sensors={useSensors(
                            useSensor(PointerSensor),
                            useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
                          )}
                          collisionDetection={closestCenter}
                          onDragEnd={(event: DragEndEvent) => {
                            const { active, over } = event;
                            if (over && active.id !== over.id) {
                              const oldIndex = formData.gallery_images.findIndex((img) => img.id === active.id);
                              const newIndex = formData.gallery_images.findIndex((img) => img.id === over.id);
                              setFormData({
                                ...formData,
                                gallery_images: arrayMove(formData.gallery_images, oldIndex, newIndex),
                              });
                            }
                          }}
                        >
                          <SortableContext items={formData.gallery_images.map((img) => img.id)} strategy={verticalListSortingStrategy}>
                            <div className="grid grid-cols-2 gap-4">
                              {formData.gallery_images.map((img, idx) => (
                                <SortableGalleryItem
                                  key={img.id}
                                  id={img.id}
                                  url={img.url}
                                  caption={img.caption}
                                  onCaptionChange={(value) => {
                                    const updatedImages = [...formData.gallery_images];
                                    updatedImages[idx] = { ...updatedImages[idx], caption: value };
                                    setFormData({ ...formData, gallery_images: updatedImages });
                                  }}
                                  onRemove={() => {
                                    setFormData({ ...formData, gallery_images: formData.gallery_images.filter((_, i) => i !== idx) });
                                  }}
                                  onEdit={() => handleEditGalleryImage(idx)}
                                  isLoading={(isLoadingEditImage || isUploadingEditedImage) && editingGalleryIndex === idx}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </DndContext>
                      </div>
                    </TabsContent>

                    <TabsContent value="testimonials" className="space-y-4 mt-4">
                      <div>
                        <Label>Adicionar Depoimento</Label>
                        <div className="space-y-2 mb-4 p-4 border rounded-lg">
                          <Input
                            placeholder="Nome do participante"
                            value={newTestimonial.participant_name}
                            onChange={(e) => setNewTestimonial({ ...newTestimonial, participant_name: e.target.value })}
                          />
                          <Input
                            placeholder="Local de residência"
                            value={newTestimonial.location}
                            onChange={(e) => setNewTestimonial({ ...newTestimonial, location: e.target.value })}
                          />
                          <div className="text-sm text-muted-foreground">
                            Caravana: <span className="font-semibold">{formData.title || "Defina o título do grupo primeiro"}</span>
                          </div>
                          <Input
                            placeholder="URL do vídeo YouTube"
                            value={newTestimonial.youtube_url}
                            onChange={(e) => setNewTestimonial({ ...newTestimonial, youtube_url: e.target.value })}
                          />
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={newTestimonial.show_on_home}
                              onCheckedChange={(checked) => setNewTestimonial({ ...newTestimonial, show_on_home: checked })}
                            />
                            <Label>Mostrar na home</Label>
                          </div>
                          <Button 
                            type="button" 
                            onClick={() => {
                              if (newTestimonial.participant_name.trim() && newTestimonial.youtube_url.trim() && formData.title.trim()) {
                                setFormData({ 
                                  ...formData, 
                                  testimonials: [...formData.testimonials, { 
                                    participant_name: newTestimonial.participant_name.trim(), 
                                    caravan_name: formData.title,
                                    location: newTestimonial.location.trim(),
                                    youtube_url: newTestimonial.youtube_url.trim(),
                                    show_on_home: newTestimonial.show_on_home
                                  }]
                                });
                                setNewTestimonial({ participant_name: "", caravan_name: "", location: "", youtube_url: "", show_on_home: false });
                              } else if (!formData.title.trim()) {
                                toast.error("Por favor, defina o título do grupo primeiro");
                              }
                            }}
                            disabled={!formData.title.trim()}
                          >
                            Adicionar Depoimento
                          </Button>
                        </div>
                        <div className="space-y-3">
                          {formData.testimonials.map((testimonial, idx) => (
                            <div key={idx} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="font-semibold">{testimonial.participant_name}</div>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    Caravana: {testimonial.caravan_name} | {testimonial.location}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-1">{testimonial.youtube_url}</p>
                                  {testimonial.show_on_home && (
                                    <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded mt-2 inline-block">
                                      Exibir na Home
                                    </span>
                                  )}
                                </div>
                                <X className="h-4 w-4 cursor-pointer" onClick={() => {
                                  setFormData({ ...formData, testimonials: formData.testimonials.filter((_, i) => i !== idx) });
                                }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <Button type="submit" className="w-full mt-6">
                    {editingId ? "Atualizar Grupo" : "Criar Grupo"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Carregando...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Ano</TableHead>
                    <TableHead>Preço</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {groups?.map((group) => (
                    <TableRow key={group.id}>
                      <TableCell className="font-medium">{group.title}</TableCell>
                      <TableCell>{group.year}</TableCell>
                      <TableCell>{group.price ? `R$ ${group.price}` : "-"}</TableCell>
                      <TableCell>{group.status}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(group)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => deleteMutation.mutate(group.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Diálogo de confirmação para remover dia do cronograma */}
        <AlertDialog open={scheduleToRemove !== null} onOpenChange={(open) => !open && setScheduleToRemove(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remover dia do cronograma?</AlertDialogTitle>
              <AlertDialogDescription>
                {scheduleToRemove !== null && formData.daily_schedule[scheduleToRemove] && (
                  <>
                    Tem certeza que deseja remover o <strong>Dia {formData.daily_schedule[scheduleToRemove].day}: {formData.daily_schedule[scheduleToRemove].title}</strong> do cronograma? Esta ação não pode ser desfeita.
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={async () => {
                  if (scheduleToRemove !== null) {
                    const newScheduleData = formData.daily_schedule.filter((_, i) => i !== scheduleToRemove);
                    
                    // Salvar no banco de dados
                    const saved = await saveScheduleToDatabase(newScheduleData);
                    
                    if (saved) {
                      if (editingScheduleIndex === scheduleToRemove) {
                        setEditingScheduleIndex(null);
                        const maxDay = newScheduleData.reduce((max, s) => Math.max(max, s.day || 0), 0);
                        setNewSchedule({ day: maxDay + 1, title: "", description: "" });
                      }
                      setFormData({ ...formData, daily_schedule: newScheduleData });
                      toast.success("Dia removido e salvo no banco!");
                    }
                    setScheduleToRemove(null);
                  }
                }}
              >
                Remover
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Dialog de Crop da Imagem Principal */}
        <ImageCropDialog
          open={mainImageCropOpen}
          onOpenChange={setMainImageCropOpen}
          imageSrc={mainImageSrc}
          aspectRatio={16 / 9}
          targetWidth={1920}
          targetHeight={1080}
          onCropComplete={handleMainImageCropComplete}
          title="Recortar Imagem Principal"
        />

        {/* Dialog de Crop do Banner */}
        <ImageCropDialog
          open={bannerCropOpen}
          onOpenChange={setBannerCropOpen}
          imageSrc={bannerImageSrc}
          aspectRatio={1200 / 180}
          targetWidth={1200}
          targetHeight={180}
          onCropComplete={handleBannerCropComplete}
          title="Recortar Banner de Serviços"
        />

        {/* Dialog de Crop do Banner de Pagamento */}
        <ImageCropDialog
          open={paymentBannerCropOpen}
          onOpenChange={setPaymentBannerCropOpen}
          imageSrc={paymentBannerImageSrc}
          aspectRatio={16 / 9}
          targetWidth={1920}
          targetHeight={1080}
          onCropComplete={handlePaymentBannerCropComplete}
          title="Recortar Banner (16:9)"
        />

        {/* Dialog de Crop do Banner de Informações */}
        <ImageCropDialog
          open={infoBannerCropOpen}
          onOpenChange={setInfoBannerCropOpen}
          imageSrc={infoBannerImageSrc}
          aspectRatio={1200 / 180}
          targetWidth={1200}
          targetHeight={180}
          onCropComplete={handleInfoBannerCropComplete}
          title="Recortar Banner Informações"
        />

        <GalleryCropDialog
          open={galleryCropOpen}
          onOpenChange={setGalleryCropOpen}
          images={galleryPendingImages}
          onComplete={handleGalleryCropComplete}
          aspectRatio={4 / 3}
          targetWidth={1200}
          targetHeight={900}
        />

        {/* Dialog de Crop para Edição de Imagem Existente */}
        <ImageCropDialog
          open={editGalleryCropOpen}
          onOpenChange={(open) => {
            setEditGalleryCropOpen(open);
            if (!open) {
              setEditingGalleryIndex(null);
              setEditGalleryImageSrc("");
            }
          }}
          imageSrc={editGalleryImageSrc}
          aspectRatio={4 / 3}
          targetWidth={1200}
          targetHeight={900}
          onCropComplete={handleEditGalleryCropComplete}
          title="Editar Imagem da Galeria"
        />
      </main>
    </div>
  );
};

export default AdminGroups;
