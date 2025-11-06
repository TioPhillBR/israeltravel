-- Fix profiles table primary key (only if it doesn't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'profiles_pkey' 
        AND conrelid = 'public.profiles'::regclass
    ) THEN
        ALTER TABLE public.profiles ADD PRIMARY KEY (id);
    END IF;
END $$;

-- Insert example travel group data with real images
INSERT INTO public.travel_groups (
  id,
  title,
  description,
  image_url,
  year,
  price,
  status,
  itinerary,
  destinations,
  included_items,
  not_included_items,
  daily_schedule,
  documents_requirements,
  gallery_images,
  testimonials
) VALUES (
  '6140dcce-db73-4861-8da8-fcd311e9b98d',
  'Experiência Terra Santa 2025',
  'Uma jornada espiritual e cultural pelos lugares mais sagrados de Israel. Visite Jerusalém, Mar da Galileia, Nazaré e muito mais em uma experiência transformadora.',
  'https://images.unsplash.com/photo-1564868584553-7f85763e4b17',
  2025,
  8500.00,
  'open',
  'Roteiro completo de 10 dias visitando os principais pontos turísticos e religiosos de Israel, incluindo Jerusalém, Tel Aviv, Haifa, Nazaré, Mar da Galileia e deserto da Judeia.',
  jsonb_build_array(
    'Jerusalém - Cidade Velha',
    'Muro das Lamentações',
    'Basílica do Santo Sepulcro',
    'Monte das Oliveiras',
    'Jardim do Getsêmani',
    'Via Dolorosa',
    'Belém - Igreja da Natividade',
    'Mar Morto',
    'Massada',
    'Nazaré - Basílica da Anunciação',
    'Cafarnaum',
    'Mar da Galileia',
    'Rio Jordão',
    'Tel Aviv - Jaffa',
    'Haifa - Jardins Bahá''í',
    'Cesareia Marítima',
    'Monte Carmelo',
    'Yad Vashem',
    'Ein Gedi',
    'Qumran'
  ),
  jsonb_build_array(
    'Passagens aéreas internacionais',
    'Hospedagem em hotéis 4 estrelas',
    'Café da manhã e jantar',
    'Transporte em ônibus climatizado',
    'Guia brasileiro especializado',
    'Todas as entradas nos locais visitados',
    'Seguro viagem internacional',
    'Kit viagem personalizado',
    'Água durante os passeios'
  ),
  jsonb_build_array(
    'Almoços',
    'Bebidas alcoólicas',
    'Despesas pessoais',
    'Gorjetas',
    'Passeios opcionais não descritos no roteiro'
  ),
  jsonb_build_array(
    jsonb_build_object('day', 1, 'title', 'Chegada em Tel Aviv', 'description', 'Chegada no aeroporto Ben Gurion, recepção e traslado ao hotel. Jantar de boas-vindas e descanso.'),
    jsonb_build_object('day', 2, 'title', 'Tel Aviv e Jaffa', 'description', 'Visita à antiga cidade portuária de Jaffa, passeio pelo calçadão de Tel Aviv e tempo livre para conhecer a cidade moderna.'),
    jsonb_build_object('day', 3, 'title', 'Cesareia, Haifa e Nazaré', 'description', 'Visita às ruínas de Cesareia Marítima, Jardins Bahá''í em Haifa e Basílica da Anunciação em Nazaré.'),
    jsonb_build_object('day', 4, 'title', 'Mar da Galileia', 'description', 'Passeio de barco no Mar da Galileia, visita a Cafarnaum, Monte das Bem-Aventuranças e local do batismo no Rio Jordão.'),
    jsonb_build_object('day', 5, 'title', 'Jerusalém - Cidade Nova', 'description', 'Visita ao Museu Yad Vashem, Knesset (Parlamento), Santuário do Livro e Ein Karem.'),
    jsonb_build_object('day', 6, 'title', 'Jerusalém - Cidade Velha', 'description', 'Caminhada pela Via Dolorosa, visita ao Muro das Lamentações, Basílica do Santo Sepulcro e bairro judeu.'),
    jsonb_build_object('day', 7, 'title', 'Monte das Oliveiras e Belém', 'description', 'Visita ao Monte das Oliveiras, Jardim do Getsêmani e Igreja da Natividade em Belém.'),
    jsonb_build_object('day', 8, 'title', 'Mar Morto e Massada', 'description', 'Visita à fortaleza de Massada com teleférico, tempo livre para banho no Mar Morto e visita a Ein Gedi.'),
    jsonb_build_object('day', 9, 'title', 'Deserto da Judeia e Qumran', 'description', 'Visita às cavernas de Qumran onde foram encontrados os Manuscritos do Mar Morto, passeio pelo deserto e última noite em Jerusalém.'),
    jsonb_build_object('day', 10, 'title', 'Despedida', 'description', 'Tempo livre pela manhã, traslado ao aeroporto e retorno ao Brasil.')
  ),
  E'DOCUMENTAÇÃO NECESSÁRIA:\n\n• Passaporte válido por pelo menos 6 meses\n• Visto não é necessário para brasileiros (turismo até 90 dias)\n• Carteira de vacinação (recomendado)\n• Seguro viagem (incluído no pacote)\n\nVACINAS RECOMENDADAS:\n\n• COVID-19 (atualizada)\n• Hepatite A e B\n• Febre Tifoide\n\nIMPORTANTE:\n\n• Verificar validade do passaporte com antecedência\n• Levar roupa modesta para locais religiosos\n• Protetor solar e chapéu são essenciais',
  jsonb_build_array(
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1569500278313-4a8b0b0e3b34', 'caption', 'Muro das Lamentações ao entardecer - Um dos locais mais sagrados do judaísmo'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1590664863685-a99ef05e9f61', 'caption', 'Cúpula da Rocha brilhando em ouro - Ícone da cidade de Jerusalém'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a', 'caption', 'Vista panorâmica de Jerusalém - Cidade três vezes santa'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1548013146-72479768bada', 'caption', 'Basílica da Anunciação em Nazaré - Local onde Maria recebeu o anjo'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1596713365684-8f0ff7d29440', 'caption', 'Mar da Galileia ao amanhecer - Cenário de diversos milagres bíblicos'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1582126632176-9c66a8b38b18', 'caption', 'Jardins Bahá''í em Haifa - Terraços espetaculares com vista para o mar'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1541500792866-07f25e0a562b', 'caption', 'Tel Aviv moderna - Prédios contemporâneos na costa mediterrânea'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1566073771259-6a8506099945', 'caption', 'Flutuando no Mar Morto - Experiência única de relaxamento'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f', 'caption', 'Fortaleza de Massada no deserto - Patrimônio histórico mundial'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1608049512601-84c81bde9998', 'caption', 'Antiga cidade portuária de Jaffa - Onde a história encontra o moderno'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1574870527166-960c70fda5ab', 'caption', 'Ruas da Cidade Velha de Jerusalém - Labirinto de história e fé'),
    jsonb_build_object('url', 'https://images.unsplash.com/photo-1619454016518-697bc231e7aa', 'caption', 'Igreja da Natividade em Belém - Local do nascimento de Jesus')
  ),
  jsonb_build_array(
    jsonb_build_object('name', 'Maria Silva', 'text', 'Viagem maravilhosa! Cada momento foi especial. O guia era muito conhecedor e atencioso. Voltaria sem pensar duas vezes!', 'image', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'),
    jsonb_build_object('name', 'João Santos', 'text', 'Uma experiência que mudou minha vida. Ver os locais que só conhecia da Bíblia foi emocionante. Organização impecável!', 'image', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'),
    jsonb_build_object('name', 'Ana Costa', 'text', 'Superou todas as expectativas! Hotéis excelentes, comida boa e um grupo maravilhoso. Já estou com saudades!', 'image', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80')
  )
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  year = EXCLUDED.year,
  price = EXCLUDED.price,
  status = EXCLUDED.status,
  itinerary = EXCLUDED.itinerary,
  destinations = EXCLUDED.destinations,
  included_items = EXCLUDED.included_items,
  not_included_items = EXCLUDED.not_included_items,
  daily_schedule = EXCLUDED.daily_schedule,
  documents_requirements = EXCLUDED.documents_requirements,
  gallery_images = EXCLUDED.gallery_images,
  testimonials = EXCLUDED.testimonials;