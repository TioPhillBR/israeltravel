-- Add max_participants column to track total available spots
ALTER TABLE public.travel_groups 
ADD COLUMN max_participants integer DEFAULT NULL;

-- Add comment for clarity
COMMENT ON COLUMN public.travel_groups.max_participants IS 'Maximum number of participants allowed in this travel group';