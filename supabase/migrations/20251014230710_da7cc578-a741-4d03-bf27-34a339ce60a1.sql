-- Add a temporary column to force types regeneration
ALTER TABLE public.gallery_images ADD COLUMN IF NOT EXISTS temp_refresh timestamp with time zone DEFAULT now();

-- Remove it immediately
ALTER TABLE public.gallery_images DROP COLUMN IF EXISTS temp_refresh;