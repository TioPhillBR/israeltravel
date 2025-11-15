-- Corrigir a função de atualização de totais do participante
-- Não deve tentar atualizar valor_pendente pois é uma coluna gerada
CREATE OR REPLACE FUNCTION update_participant_payment_totals()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Recalcula apenas o valor_pago do participante somando todos os pagamentos confirmados
  -- valor_pendente é uma coluna gerada e será atualizada automaticamente
  UPDATE group_participants
  SET 
    valor_pago = COALESCE((
      SELECT SUM(valor)
      FROM group_payments
      WHERE participant_id = COALESCE(NEW.participant_id, OLD.participant_id)
        AND status = 'confirmado'
    ), 0)
  WHERE id = COALESCE(NEW.participant_id, OLD.participant_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$;