-- Add separate address fields to company_info table
ALTER TABLE public.company_info 
ADD COLUMN IF NOT EXISTS cep TEXT,
ADD COLUMN IF NOT EXISTS logradouro TEXT,
ADD COLUMN IF NOT EXISTS numero TEXT,
ADD COLUMN IF NOT EXISTS complemento TEXT,
ADD COLUMN IF NOT EXISTS bairro TEXT,
ADD COLUMN IF NOT EXISTS cidade TEXT,
ADD COLUMN IF NOT EXISTS uf TEXT;

-- Create index for CEP lookups
CREATE INDEX IF NOT EXISTS idx_company_info_cep ON public.company_info(cep);