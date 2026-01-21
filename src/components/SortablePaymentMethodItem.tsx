import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

interface PaymentMethod {
  method: string;
  label: string;
  discount_percentage: number;
  enabled: boolean;
}

interface SortablePaymentMethodItemProps {
  pm: PaymentMethod;
  index: number;
  price: string;
  onUpdate: (index: number, field: string, value: any) => void;
  onRemove: (index: number) => void;
}

export function SortablePaymentMethodItem({ 
  pm, 
  index, 
  price, 
  onUpdate, 
  onRemove 
}: SortablePaymentMethodItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: pm.method });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isDefault = ["pix", "boleto", "cartao"].includes(pm.method);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-4 p-3 bg-background rounded-md border"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>
      
      <Switch
        checked={pm.enabled}
        onCheckedChange={(checked) => onUpdate(index, "enabled", checked)}
      />
      
      <div className="flex-1">
        <Input
          value={pm.label}
          onChange={(e) => onUpdate(index, "label", e.target.value)}
          className="font-medium"
        />
      </div>
      
      <div className="flex items-center gap-2">
        <Label className="text-xs whitespace-nowrap">Desconto %</Label>
        <Input
          type="number"
          min="0"
          max="100"
          step="1"
          className="w-20"
          value={pm.discount_percentage}
          onChange={(e) => onUpdate(index, "discount_percentage", parseFloat(e.target.value) || 0)}
        />
      </div>
      
      {pm.discount_percentage > 0 && price && (
        <span className="text-xs text-green-600 whitespace-nowrap">
          R$ {((parseFloat(price) * (1 - pm.discount_percentage / 100))).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
        </span>
      )}
      
      {!isDefault && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:text-destructive"
          onClick={() => onRemove(index)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
