-- Create flight_leads table for flight booking requests
CREATE TABLE public.flight_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  departure_date DATE NOT NULL,
  return_date DATE NOT NULL,
  total_people INTEGER NOT NULL,
  adults INTEGER NOT NULL,
  children INTEGER NOT NULL DEFAULT 0,
  children_ages TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.flight_leads ENABLE ROW LEVEL SECURITY;

-- Create policies for flight_leads
CREATE POLICY "Admins can view flight leads" 
ON public.flight_leads 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can create flight leads" 
ON public.flight_leads 
FOR INSERT 
WITH CHECK (true);