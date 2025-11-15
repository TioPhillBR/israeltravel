-- Create table for travel group costs
CREATE TABLE public.travel_group_costs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES public.travel_groups(id) ON DELETE CASCADE,
  terrestre NUMERIC NOT NULL DEFAULT 0,
  aereo_internacional NUMERIC NOT NULL DEFAULT 0,
  aereo_domestico NUMERIC NOT NULL DEFAULT 0,
  seguro_viagem NUMERIC NOT NULL DEFAULT 0,
  taxas_terceiros NUMERIC NOT NULL DEFAULT 0,
  ajuda_ministerial NUMERIC NOT NULL DEFAULT 0,
  custo_operacional NUMERIC NOT NULL DEFAULT 0,
  outros_custos JSONB NOT NULL DEFAULT '[]'::jsonb,
  markup_percentual NUMERIC NOT NULL DEFAULT 0,
  total_custos NUMERIC NOT NULL DEFAULT 0,
  preco_venda NUMERIC NOT NULL DEFAULT 0,
  lucro NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(group_id)
);

-- Enable Row Level Security
ALTER TABLE public.travel_group_costs ENABLE ROW LEVEL SECURITY;

-- Create policies for admins
CREATE POLICY "Admins can manage travel group costs"
ON public.travel_group_costs
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_travel_group_costs_updated_at
BEFORE UPDATE ON public.travel_group_costs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();