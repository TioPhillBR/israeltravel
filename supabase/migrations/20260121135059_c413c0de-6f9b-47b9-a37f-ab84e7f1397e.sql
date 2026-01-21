-- Adicionar campos para controle de juros e entrada no parcelamento
ALTER TABLE travel_groups 
ADD COLUMN installment_has_interest boolean DEFAULT false,
ADD COLUMN installment_entry_percentage numeric DEFAULT 0,
ADD COLUMN installment_entry_value numeric DEFAULT 0;