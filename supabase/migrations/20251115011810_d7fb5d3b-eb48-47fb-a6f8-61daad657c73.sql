-- Add cotacao_dolar to travel_group_costs
ALTER TABLE travel_group_costs 
ADD COLUMN cotacao_dolar NUMERIC NOT NULL DEFAULT 5.00;

-- Create group_participants table
CREATE TABLE group_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES travel_groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  
  -- Participant data (if not a registered user)
  nome_completo TEXT NOT NULL,
  email TEXT NOT NULL,
  telefone TEXT,
  cpf TEXT,
  data_nascimento DATE,
  
  -- Payment data
  valor_total NUMERIC NOT NULL DEFAULT 0,
  valor_pago NUMERIC NOT NULL DEFAULT 0,
  valor_pendente NUMERIC GENERATED ALWAYS AS (valor_total - valor_pago) STORED,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'ativo', -- ativo, cancelado, lista_espera
  observacoes TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for group_participants
CREATE INDEX idx_group_participants_group_id ON group_participants(group_id);
CREATE INDEX idx_group_participants_user_id ON group_participants(user_id);
CREATE INDEX idx_group_participants_email ON group_participants(email);

-- Enable RLS on group_participants
ALTER TABLE group_participants ENABLE ROW LEVEL SECURITY;

-- RLS policies for group_participants
CREATE POLICY "Admins can manage participants"
ON group_participants
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own participant data"
ON group_participants
FOR SELECT
USING (auth.uid() = user_id);

-- Create group_payments table
CREATE TABLE group_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES group_participants(id) ON DELETE CASCADE,
  group_id UUID NOT NULL REFERENCES travel_groups(id) ON DELETE CASCADE,
  
  -- Payment data
  valor NUMERIC NOT NULL,
  data_pagamento DATE NOT NULL,
  forma_pagamento TEXT NOT NULL, -- dinheiro, pix, cartao_credito, cartao_debito, transferencia
  
  -- Receipt
  comprovante_url TEXT,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pendente', -- pendente, confirmado, estornado
  confirmado_por UUID REFERENCES profiles(id),
  confirmado_em TIMESTAMPTZ,
  
  -- Notes
  observacoes TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create indexes for group_payments
CREATE INDEX idx_group_payments_participant_id ON group_payments(participant_id);
CREATE INDEX idx_group_payments_group_id ON group_payments(group_id);
CREATE INDEX idx_group_payments_data_pagamento ON group_payments(data_pagamento);

-- Enable RLS on group_payments
ALTER TABLE group_payments ENABLE ROW LEVEL SECURITY;

-- RLS policies for group_payments
CREATE POLICY "Admins can manage payments"
ON group_payments
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own payments"
ON group_payments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM group_participants
    WHERE group_participants.id = group_payments.participant_id
    AND group_participants.user_id = auth.uid()
  )
);

-- Create updated_at trigger for group_participants
CREATE TRIGGER update_group_participants_updated_at
BEFORE UPDATE ON group_participants
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Create updated_at trigger for group_payments
CREATE TRIGGER update_group_payments_updated_at
BEFORE UPDATE ON group_payments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Create group_financial_summary view
CREATE OR REPLACE VIEW group_financial_summary AS
SELECT 
  tg.id as group_id,
  tg.title,
  tg.year,
  tg.status,
  COUNT(DISTINCT gp.id) FILTER (WHERE gp.status = 'ativo') as total_participantes,
  COALESCE(SUM(gp.valor_total) FILTER (WHERE gp.status = 'ativo'), 0) as receita_total,
  COALESCE(SUM(gp.valor_pago) FILTER (WHERE gp.status = 'ativo'), 0) as receita_recebida,
  COALESCE(SUM(gp.valor_pendente) FILTER (WHERE gp.status = 'ativo'), 0) as receita_pendente,
  COALESCE(tgc.total_custos, 0) as total_custos_usd,
  COALESCE(tgc.preco_venda, 0) as preco_venda_usd,
  COALESCE(tgc.lucro, 0) as lucro_projetado_usd,
  COALESCE(tgc.cotacao_dolar, 5.00) as cotacao_dolar,
  COALESCE(tgc.total_custos * tgc.cotacao_dolar, 0) as total_custos_brl,
  COALESCE(SUM(gp.valor_pago) FILTER (WHERE gp.status = 'ativo'), 0) - COALESCE(tgc.total_custos * tgc.cotacao_dolar, 0) as lucro_real_brl,
  CASE 
    WHEN COALESCE(SUM(gp.valor_total) FILTER (WHERE gp.status = 'ativo'), 0) > 0 
    THEN (COALESCE(SUM(gp.valor_pago) FILTER (WHERE gp.status = 'ativo'), 0) / SUM(gp.valor_total) FILTER (WHERE gp.status = 'ativo')) * 100
    ELSE 0
  END as percentual_recebido
FROM travel_groups tg
LEFT JOIN group_participants gp ON gp.group_id = tg.id
LEFT JOIN travel_group_costs tgc ON tgc.group_id = tg.id
GROUP BY tg.id, tg.title, tg.year, tg.status, tgc.total_custos, tgc.preco_venda, tgc.lucro, tgc.cotacao_dolar;