-- Adicionar campo de formas de pagamento com descontos diferenciados
ALTER TABLE travel_groups 
ADD COLUMN payment_methods jsonb DEFAULT '[
  {"method": "pix", "label": "PIX", "discount_percentage": 0, "enabled": true},
  {"method": "boleto", "label": "Boleto Bancário", "discount_percentage": 0, "enabled": true},
  {"method": "cartao", "label": "Cartão de Crédito", "discount_percentage": 0, "enabled": true}
]'::jsonb;