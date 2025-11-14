-- Add category and group relationship to gallery_images
ALTER TABLE public.gallery_images 
ADD COLUMN category text DEFAULT 'geral',
ADD COLUMN group_id uuid REFERENCES public.travel_groups(id) ON DELETE SET NULL,
ADD COLUMN year integer;

-- Create FAQs table
CREATE TABLE public.faqs (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question text NOT NULL,
  answer text NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view FAQs"
ON public.faqs FOR SELECT
USING (true);

CREATE POLICY "Admins can manage FAQs"
ON public.faqs FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create company_info table
CREATE TABLE public.company_info (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_name text NOT NULL DEFAULT 'Israel Travel',
  about text,
  email text,
  phone text,
  whatsapp text,
  address text,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.company_info ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view company info"
ON public.company_info FOR SELECT
USING (true);

CREATE POLICY "Admins can manage company info"
ON public.company_info FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Insert default company info
INSERT INTO public.company_info (company_name, email, phone, whatsapp)
VALUES ('Israel Travel', 'contato@israeltravel.com', '(11) 99999-9999', '5511999999999');

-- Create social_media table
CREATE TABLE public.social_media (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  platform text NOT NULL,
  url text NOT NULL,
  icon_name text NOT NULL,
  order_index integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.social_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view social media"
ON public.social_media FOR SELECT
USING (true);

CREATE POLICY "Admins can manage social media"
ON public.social_media FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add triggers for updated_at
CREATE TRIGGER update_faqs_updated_at
BEFORE UPDATE ON public.faqs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_company_info_updated_at
BEFORE UPDATE ON public.company_info
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();