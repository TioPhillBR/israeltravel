-- Adicionar campo de observações do parcelamento
ALTER TABLE travel_groups 
ADD COLUMN installment_notes text DEFAULT '';