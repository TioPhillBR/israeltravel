-- Add new fields to travel_groups table for customizable content
ALTER TABLE public.travel_groups
ADD COLUMN IF NOT EXISTS destinations JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS included_items JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS not_included_items JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS daily_schedule JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS documents_requirements TEXT,
ADD COLUMN IF NOT EXISTS gallery_images JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS testimonials JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.travel_groups.destinations IS 'Array of destination names for this travel group';
COMMENT ON COLUMN public.travel_groups.included_items IS 'Array of items included in the package';
COMMENT ON COLUMN public.travel_groups.not_included_items IS 'Array of items not included in the package';
COMMENT ON COLUMN public.travel_groups.daily_schedule IS 'Array of daily activities with day, title, and description';
COMMENT ON COLUMN public.travel_groups.documents_requirements IS 'Text describing required documents and travel requirements';
COMMENT ON COLUMN public.travel_groups.gallery_images IS 'Array of image URLs for this specific group gallery';
COMMENT ON COLUMN public.travel_groups.testimonials IS 'Array of testimonials with name, text, and optional image';