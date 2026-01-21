import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X, Crop } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface SortableGalleryItemProps {
  id: string;
  url: string;
  caption: string;
  onCaptionChange: (value: string) => void;
  onRemove: () => void;
  onEdit?: () => void;
}

export function SortableGalleryItem({ id, url, caption, onCaptionChange, onRemove, onEdit }: SortableGalleryItemProps) {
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
      <img src={url} alt={caption} className="w-full h-48 object-cover" />
      <div className="p-2 bg-background">
        <Input
          placeholder="Editar legenda"
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          className="text-sm"
        />
      </div>
      <div className="absolute top-2 right-2 flex gap-1">
        {onEdit && (
          <button
            type="button"
            className="bg-primary text-primary-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={onEdit}
            title="Recortar imagem"
          >
            <Crop className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          className="bg-destructive text-destructive-foreground p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={onRemove}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
