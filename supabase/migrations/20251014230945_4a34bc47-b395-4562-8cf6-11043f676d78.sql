-- Atualizar imagens dos grupos de viagem com URLs confiáveis
UPDATE travel_groups 
SET image_url = 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80'
WHERE id = '0a9dea98-e74d-4dce-8e4c-4b27e30cba1e';

UPDATE travel_groups 
SET image_url = 'https://images.unsplash.com/photo-1544584143-3dc149e120c1?auto=format&fit=crop&w=800&q=80'
WHERE id = '368770ee-91e6-4941-a998-fbbd17f8d63b';

UPDATE travel_groups 
SET image_url = 'https://images.unsplash.com/photo-1580316066990-e2e1ae7c2f18?auto=format&fit=crop&w=800&q=80'
WHERE id = '0cd1b759-f6eb-494d-aa3f-3710171759aa';

UPDATE travel_groups 
SET image_url = 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80'
WHERE id = '55d12adc-6df9-4456-81fd-7835a39f057e';

-- Atualizar imagens da galeria com URLs confiáveis
UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1544584143-3dc149e120c1?auto=format&fit=crop&w=1200&q=80'
WHERE id = '13e6c7c9-0dd5-4eec-b432-22d71d843cd4';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80'
WHERE id = 'bd14735c-4aaf-4a14-9bb9-d62c0b2d7034';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1580316066990-e2e1ae7c2f18?auto=format&fit=crop&w=1200&q=80'
WHERE id = 'de15663d-6406-46f0-8784-9864be0d38b9';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&w=1200&q=80'
WHERE id = '99acf117-54e0-428b-b820-7c5c1b88e24d';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1541421993769-0b0da0b73c11?auto=format&fit=crop&w=1200&q=80'
WHERE id = '8f3f9f10-a935-478e-8a1e-bbc4c0164478';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1505159940484-eb2b9f2588e2?auto=format&fit=crop&w=1200&q=80'
WHERE id = 'b2b45c71-0fda-4907-b462-8fe178567070';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80'
WHERE id = 'e2f5dbed-3f82-4f99-9a2c-51c9ef5bc906';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'
WHERE id = 'f0ef6f25-08c8-44e0-b256-6f0ffdeb7edc';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80'
WHERE id = '8b7764bc-0462-42f8-85e0-7e7599ccbecc';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&w=1200&q=80'
WHERE id = 'd982c1a3-8c28-42cb-bda4-436796325191';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1464207687429-7505649dae38?auto=format&fit=crop&w=1200&q=80'
WHERE id = '34fd98fb-1ad6-4a83-8f77-4e42975a3d72';

UPDATE gallery_images 
SET url = 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80'
WHERE id = 'd2279c65-1bca-4016-86fe-e1c633d32242';

-- Atualizar miniaturas dos depoimentos
UPDATE testimonials 
SET thumbnail_url = 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=800&q=80'
WHERE title LIKE '%Maria Silva%';

UPDATE testimonials 
SET thumbnail_url = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80'
WHERE title LIKE '%João Santos%';

UPDATE testimonials 
SET thumbnail_url = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80'
WHERE title LIKE '%Ana Paula%';

UPDATE testimonials 
SET thumbnail_url = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80'
WHERE title LIKE '%Pastor Carlos%';

UPDATE testimonials 
SET thumbnail_url = 'https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=800&q=80'
WHERE title LIKE '%Família Rodrigues%';

UPDATE testimonials 
SET thumbnail_url = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80'
WHERE title LIKE '%Marcos%';