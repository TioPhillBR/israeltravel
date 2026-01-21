import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ScheduleItem {
  day: number;
  title: string;
  description: string;
}

interface SortableScheduleItemProps {
  id: string;
  schedule: ScheduleItem;
  isEditing: boolean;
  onEdit: () => void;
  onRemove: () => void;
}

export function SortableScheduleItem({ 
  id, 
  schedule, 
  isEditing, 
  onEdit, 
  onRemove 
}: SortableScheduleItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit();
  };

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onRemove();
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`p-3 border rounded-lg transition-colors ${isEditing ? 'border-primary bg-primary/10' : ''} ${isDragging ? 'opacity-50 shadow-lg' : ''}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-start gap-2 flex-1">
          <div 
            className="mt-1 cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded" 
            {...attributes} 
            {...listeners}
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <div className="font-semibold">Dia {schedule.day}: {schedule.title}</div>
            <div 
              className="text-sm text-muted-foreground mt-1 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: schedule.description }}
            />
          </div>
        </div>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={handleEditClick}
          >
            <Pencil className="h-4 w-4 text-primary" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={handleRemoveClick}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
    </div>
  );
}
