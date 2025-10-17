-- Force types regeneration by adding a comment to trigger schema update
COMMENT ON TABLE public.contact_leads IS 'Leads from contact form submissions';
COMMENT ON TABLE public.gallery_images IS 'Gallery images for the website';
COMMENT ON TABLE public.testimonials IS 'Customer testimonial videos';
COMMENT ON TABLE public.travel_groups IS 'Travel group offerings';
COMMENT ON TABLE public.pages IS 'Dynamic pages content';
COMMENT ON TABLE public.profiles IS 'User profile information';
COMMENT ON TABLE public.user_roles IS 'User role assignments';