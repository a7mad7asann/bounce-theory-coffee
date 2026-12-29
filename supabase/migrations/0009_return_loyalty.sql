-- The status RPC already reverses earned points before updating orders.status.
-- Refund the original debit in the same transaction, independent of restocking.
ALTER TABLE public.loyalty_transactions DROP CONSTRAINT IF EXISTS loyalty_transactions_reason_check;
ALTER TABLE public.loyalty_transactions ADD CONSTRAINT loyalty_transactions_reason_check
  CHECK (reason IN ('order_delivered_earn', 'order_redeem', 'order_cancel_refund',
    'order_returned_reverse', 'order_return_refund', 'manual_adjustment', 'expiry'));

CREATE OR REPLACE FUNCTION public.refund_returned_points()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  refund integer;
  balance integer;
  refund_key text := 'loyalty_refund:' || NEW.id;
BEGIN
  -- Only restore a posted debit. An incomplete legacy order may have none.
  SELECT -delta_points INTO refund FROM loyalty_transactions
    WHERE order_id = NEW.id AND wallet_id = NEW.loyalty_wallet_id
      AND reason = 'order_redeem' AND event_key = 'loyalty_redeem:' || NEW.id;
  IF refund IS NULL OR refund <= 0 OR EXISTS (
    SELECT 1 FROM loyalty_transactions WHERE event_key = refund_key
  ) THEN
    RETURN NEW;
  END IF;

  UPDATE loyalty_wallets SET balance_points = balance_points + refund, updated_at = now()
    WHERE id = NEW.loyalty_wallet_id RETURNING balance_points INTO STRICT balance;
  INSERT INTO loyalty_transactions (wallet_id, order_id, delta_points, balance_after, reason, event_key, note)
  VALUES (NEW.loyalty_wallet_id, NEW.id, refund, balance, 'order_return_refund', refund_key,
    'استرداد النقاط المستخدمة في الطلب المرتجع ' || NEW.order_no);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS refund_returned_points ON public.orders;
CREATE TRIGGER refund_returned_points AFTER UPDATE OF status ON public.orders
  FOR EACH ROW WHEN (NEW.status = 'returned' AND OLD.status IS DISTINCT FROM NEW.status
    AND NEW.loyalty_wallet_id IS NOT NULL AND NEW.loyalty_points_redeemed > 0)
  EXECUTE FUNCTION public.refund_returned_points();
