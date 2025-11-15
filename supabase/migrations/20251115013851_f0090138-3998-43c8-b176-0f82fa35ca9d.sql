-- Função para atualizar o valor_pago do participante
CREATE OR REPLACE FUNCTION update_participant_payment_totals()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Recalcula o valor_pago do participante somando todos os pagamentos confirmados
  UPDATE group_participants
  SET 
    valor_pago = COALESCE((
      SELECT SUM(valor)
      FROM group_payments
      WHERE participant_id = COALESCE(NEW.participant_id, OLD.participant_id)
        AND status = 'confirmado'
    ), 0),
    valor_pendente = valor_total - COALESCE((
      SELECT SUM(valor)
      FROM group_payments
      WHERE participant_id = COALESCE(NEW.participant_id, OLD.participant_id)
        AND status = 'confirmado'
    ), 0)
  WHERE id = COALESCE(NEW.participant_id, OLD.participant_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Trigger para INSERT de pagamentos
CREATE TRIGGER update_participant_totals_on_payment_insert
AFTER INSERT ON group_payments
FOR EACH ROW
EXECUTE FUNCTION update_participant_payment_totals();

-- Trigger para UPDATE de pagamentos
CREATE TRIGGER update_participant_totals_on_payment_update
AFTER UPDATE ON group_payments
FOR EACH ROW
EXECUTE FUNCTION update_participant_payment_totals();

-- Trigger para DELETE de pagamentos
CREATE TRIGGER update_participant_totals_on_payment_delete
AFTER DELETE ON group_payments
FOR EACH ROW
EXECUTE FUNCTION update_participant_payment_totals();

-- Atualizar a view para calcular receita_recebida corretamente
DROP VIEW IF EXISTS group_financial_summary;

CREATE OR REPLACE VIEW group_financial_summary AS
SELECT 
  tg.id as group_id,
  tg.title,
  tg.year,
  tg.status,
  COUNT(DISTINCT gp.id) FILTER (WHERE gp.status = 'ativo') as total_participantes,
  COALESCE(SUM(gp.valor_total) FILTER (WHERE gp.status = 'ativo'), 0) as receita_total,
  COALESCE((
    SELECT SUM(gpy.valor)
    FROM group_payments gpy
    WHERE gpy.group_id = tg.id
      AND gpy.status = 'confirmado'
  ), 0) as receita_recebida,
  COALESCE(SUM(gp.valor_pendente) FILTER (WHERE gp.status = 'ativo'), 0) as receita_pendente,
  COALESCE(tgc.total_custos, 0) as total_custos_usd,
  COALESCE(tgc.preco_venda, 0) as preco_venda_usd,
  COALESCE(tgc.lucro, 0) as lucro_projetado_usd,
  COALESCE(tgc.cotacao_dolar, 5.00) as cotacao_dolar,
  COALESCE(tgc.total_custos * tgc.cotacao_dolar, 0) as total_custos_brl,
  COALESCE((
    SELECT SUM(gpy.valor)
    FROM group_payments gpy
    WHERE gpy.group_id = tg.id
      AND gpy.status = 'confirmado'
  ), 0) - COALESCE(tgc.total_custos * tgc.cotacao_dolar, 0) as lucro_real_brl,
  CASE 
    WHEN COALESCE(SUM(gp.valor_total) FILTER (WHERE gp.status = 'ativo'), 0) > 0 
    THEN (COALESCE((
      SELECT SUM(gpy.valor)
      FROM group_payments gpy
      WHERE gpy.group_id = tg.id
        AND gpy.status = 'confirmado'
    ), 0) / SUM(gp.valor_total) FILTER (WHERE gp.status = 'ativo')) * 100
    ELSE 0
  END as percentual_recebido
FROM travel_groups tg
LEFT JOIN group_participants gp ON gp.group_id = tg.id
LEFT JOIN travel_group_costs tgc ON tgc.group_id = tg.id
GROUP BY tg.id, tg.title, tg.year, tg.status, tgc.total_custos, tgc.preco_venda, tgc.lucro, tgc.cotacao_dolar;