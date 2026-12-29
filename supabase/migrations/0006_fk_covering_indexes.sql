-- ==============================================================================
-- SOKOON Coffee — Covering Indexes for Foreign Keys
-- Eliminates all 19 unindexed_foreign_keys advisories for fast joins & deletes.
-- Purely additive (IF NOT EXISTS), zero destructive operations.
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_actor_id ON public.admin_audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_campaign_expenses_campaign_id ON public.campaign_expenses(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_expenses_created_by ON public.campaign_expenses(created_by);
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_order_id ON public.coupon_redemptions(order_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_actor_id ON public.inventory_movements(actor_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_order_id ON public.inventory_movements(order_id);
CREATE INDEX IF NOT EXISTS idx_loyalty_transactions_order_id ON public.loyalty_transactions(order_id);
CREATE INDEX IF NOT EXISTS idx_loyalty_transactions_wallet_id ON public.loyalty_transactions(wallet_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_created_by ON public.media_assets(created_by);
CREATE INDEX IF NOT EXISTS idx_operating_expenses_created_by ON public.operating_expenses(created_by);
CREATE INDEX IF NOT EXISTS idx_order_status_history_actor_id ON public.order_status_history(actor_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order_id ON public.order_status_history(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_coupon_id ON public.orders(coupon_id);
CREATE INDEX IF NOT EXISTS idx_orders_loyalty_wallet_id ON public.orders(loyalty_wallet_id);
CREATE INDEX IF NOT EXISTS idx_quiz_answers_question_id ON public.quiz_answers(question_id);
CREATE INDEX IF NOT EXISTS idx_quiz_rules_fallback_variant_id ON public.quiz_recommendation_rules(fallback_variant_id);
CREATE INDEX IF NOT EXISTS idx_quiz_rules_target_variant_id ON public.quiz_recommendation_rules(target_variant_id);
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by ON public.site_settings(updated_by);
CREATE INDEX IF NOT EXISTS idx_site_versions_created_by ON public.site_versions(created_by);
