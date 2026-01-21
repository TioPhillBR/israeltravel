import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X, Crop, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface SortableGalleryItemProps {
  id: string;
  url: string;
  caption: string;
  onCaptionChange: (value: string) => void;
  onRemove: () => void;
  onEdit?: () => void;
  isLoading?: boolean;
}

export function SortableGalleryItem({ id, url, caption, onCaptionChange, onRemove, onEdit, isLoading }: SortableGalleryItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group border rounded-lg overflow-hidden">
      <div className="absolute top-2 left-2 z-10 bg-background/80 p-1 rounded cursor-move" {...attributes} {...listeners}>
        <GripVertical className="h-4 w-4" />
      </div>
      
      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-20 bg-background/80 flex items-center justify-center animate-fade-in">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Carregando...</span>
          </div>
        </div>
      )}
      
      <img src={url} alt={caption} className="w-full h-48 object-cover" />
      <div className="p-2 bg-background">
        <Input
          placeholder="Editar legenda"
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          className="text-sm"
          disabled={isLoading}
        />
      </div>
      <div className="absolute top-2 right-2 flex gap-1">
        {onEdit && (
          <button
            type="button"
            className="bg-primary text-primary-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
            onClick={onEdit}
            title="Recortar imagem"
            disabled={isLoading}
          >
            <Crop className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          className="bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
          onClick={onRemove}
          disabled={isLoading}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
