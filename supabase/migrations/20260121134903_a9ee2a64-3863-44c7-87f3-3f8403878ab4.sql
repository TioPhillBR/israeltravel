-- Adicionar coluna de opções de parcelamento na tabela travel_groups
ALTER TABLE travel_groups 
ADD COLUMN installment_options jsonb DEFAULT '[]'::jsonb;