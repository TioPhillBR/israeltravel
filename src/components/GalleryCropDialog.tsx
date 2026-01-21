import { useState, useCallback } from "react";
import Cropper, { Area } from "react-easy-crop";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Loader2, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";

interface GalleryImage {
  file: File;
  dataUrl: string;
  caption: string;
}

interface GalleryCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  images: GalleryImage[];
  onComplete: (croppedImages: Array<{ blob: Blob; caption: string }>) => void;
  aspectRatio?: number;
  targetWidth?: number;
  targetHeight?: number;
}

// Função para criar imagem a partir de URL
const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous");
    image.src = url;
  });

// Função para obter a área cropada
async function getCroppedImg(
  imageSrc: string,
  pixelCrop: Area,
  targetWidth: number,
  targetHeight: number
): Promise<Blob> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("No 2d context");
  }

  canvas.width = targetWidth;
  canvas.height = targetHeight;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    targetWidth,
    targetHeight
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Canvas is empty"));
        }
      },
      "image/jpeg",
      0.85
    );
  });
}

export function GalleryCropDialog({
  open,
  onOpenChange,
  images,
  onComplete,
  aspectRatio = 4 / 3,
  targetWidth = 1200,
  targetHeight = 900,
}: GalleryCropDialogProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreas, setCroppedAreas] = useState<Map<number, Area>>(new Map());
  const [captions, setCaptions] = useState<Map<number, string>>(new Map());
  const [isProcessing, setIsProcessing] = useState(false);

  const currentImage = images[currentIndex];

  const onCropChange = useCallback((location: { x: number; y: number }) => {
    setCrop(location);
  }, []);

  const onZoomChange = useCallback((newZoom: number) => {
    setZoom(newZoom);
  }, []);

  const onCropCompleteCallback = useCallback(
    (_croppedArea: Area, croppedAreaPixels: Area) => {
      setCroppedAreas((prev) => new Map(prev).set(currentIndex, croppedAreaPixels));
    },
    [currentIndex]
  );

  const handleCaptionChange = (value: string) => {
    setCaptions((prev) => new Map(prev).set(currentIndex, value));
  };

  const getCurrentCaption = () => {
    return captions.get(currentIndex) ?? images[currentIndex]?.caption ?? "";
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
    }
  };

  const handleConfirm = async () => {
    setIsProcessing(true);
    try {
      const results: Array<{ blob: Blob; caption: string }> = [];

      for (let i = 0; i < images.length; i++) {
        const area = croppedAreas.get(i);
        const caption = captions.get(i) ?? images[i].caption ?? "";

        if (area) {
          const croppedBlob = await getCroppedImg(
            images[i].dataUrl,
            area,
            targetWidth,
            targetHeight
          );
          results.push({ blob: croppedBlob, caption });
        }
      }

      onComplete(results);
      onOpenChange(false);
      resetState();
    } catch (error) {
      console.error("Erro ao processar imagens:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetState = () => {
    setCurrentIndex(0);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreas(new Map());
    setCaptions(new Map());
  };

  const handleClose = () => {
    onOpenChange(false);
    resetState();
  };

  const allImagesProcessed = images.every((_, i) => croppedAreas.has(i));

  if (!currentImage) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            Recortar Imagens da Galeria ({currentIndex + 1} de {images.length})
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Ajuste cada imagem usando zoom e posição. As imagens serão redimensionadas para {targetWidth}x{targetHeight}px.
          </p>

          {/* Área de Crop */}
          <div className="relative h-[300px] bg-muted rounded-lg overflow-hidden">
            <Cropper
              image={currentImage.dataUrl}
              crop={crop}
              zoom={zoom}
              aspect={aspectRatio}
              onCropChange={onCropChange}
              onZoomChange={onZoomChange}
              onCropComplete={onCropCompleteCallback}
              showGrid={true}
              style={{
                containerStyle: {
                  borderRadius: "0.5rem",
                },
              }}
            />
          </div>

          {/* Navegação entre imagens */}
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Anterior
            </Button>

            <div className="flex gap-1">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(i);
                    setCrop({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    i === currentIndex
                      ? "bg-primary"
                      : croppedAreas.has(i)
                      ? "bg-primary/50"
                      : "bg-muted-foreground/30"
                  }`}
                />
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleNext}
              disabled={currentIndex === images.length - 1}
            >
              Próxima
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>

          {/* Legenda da imagem atual */}
          <div>
            <Label htmlFor="gallery-caption">Legenda da imagem</Label>
            <Input
              id="gallery-caption"
              placeholder="Digite uma legenda para esta imagem"
              value={getCurrentCaption()}
              onChange={(e) => handleCaptionChange(e.target.value)}
            />
          </div>

          {/* Controles de Zoom */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Zoom</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setZoom(1)}
              >
                <RotateCcw className="h-4 w-4 mr-1" />
                Resetar
              </Button>
            </div>
            <div className="flex items-center gap-3">
              <ZoomOut className="h-4 w-4 text-muted-foreground" />
              <Slider
                value={[zoom]}
                onValueChange={(value) => setZoom(value[0])}
                min={1}
                max={3}
                step={0.1}
                className="flex-1"
              />
              <ZoomIn className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isProcessing || !allImagesProcessed}
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processando {images.length} imagens...
              </>
            ) : (
              `Confirmar ${images.length} imagem(ns)`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
