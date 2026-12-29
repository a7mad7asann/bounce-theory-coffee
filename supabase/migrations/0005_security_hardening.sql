-- ==============================================================================
-- SOKOON Coffee — Security & RLS Policy Hardening (Run manually in SQL Editor)
-- Fixes:
-- 1. public_catalog_view security_invoker = true + restricted to service_role
-- 2. SECURITY DEFINER RPCs restricted strictly to service_role
-- 3. Revoke EXECUTE on is_sokoon_admin() from anon (eliminates anon WARN)
-- 4. Eliminate all 9 multiple_permissive_policies WARNs by replacing overlapping
--    FOR ALL admin policies with explicit INSERT / UPDATE / DELETE policies and
--    splitting anon vs authenticated SELECT policies cleanly.
-- ==============================================================================

-- 1. Restrict public_catalog_view
ALTER VIEW public.public_catalog_view SET (security_invoker = true);
REVOKE SELECT ON public.public_catalog_view FROM anon, authenticated;
GRANT SELECT ON public.public_catalog_view TO service_role;

-- 2. Restrict SECURITY DEFINER mutation RPCs strictly to service_role
REVOKE EXECUTE ON FUNCTION public.publish_site_version(UUID, UUID) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.adjust_inventory_atomic(UUID, INTEGER, TEXT, TEXT, UUID, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.transition_order_status(UUID, TEXT, TEXT, UUID, BOOLEAN) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.publish_site_version(UUID, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.adjust_inventory_atomic(UUID, INTEGER, TEXT, TEXT, UUID, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.transition_order_status(UUID, TEXT, TEXT, UUID, BOOLEAN) TO service_role;

-- 3. Revoke EXECUTE on is_sokoon_admin() from PUBLIC & anon
REVOKE EXECUTE ON FUNCTION public.is_sokoon_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_sokoon_admin() TO authenticated, service_role;

-- 4. Split policies cleanly (zero overlap for authenticated SELECT!)
-- site_versions
DROP POLICY IF EXISTS site_versions_public_read ON public.site_versions;
DROP POLICY IF EXISTS site_versions_admin_all ON public.site_versions;
CREATE POLICY site_versions_anon_read ON public.site_versions FOR SELECT TO anon USING (status = 'published');
CREATE POLICY site_versions_auth_read ON public.site_versions FOR SELECT TO authenticated USING (status = 'published' OR is_sokoon_admin());
CREATE POLICY site_versions_admin_ins ON public.site_versions FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY site_versions_admin_upd ON public.site_versions FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY site_versions_admin_del ON public.site_versions FOR DELETE TO authenticated USING (is_sokoon_admin());

-- page_sections
DROP POLICY IF EXISTS page_sections_public_read ON public.page_sections;
DROP POLICY IF EXISTS page_sections_admin_all ON public.page_sections;
CREATE POLICY page_sections_anon_read ON public.page_sections FOR SELECT TO anon USING (
  enabled = TRUE
  AND (starts_at IS NULL OR starts_at <= NOW())
  AND (ends_at IS NULL OR ends_at >= NOW())
  AND EXISTS (SELECT 1 FROM public.site_versions v WHERE v.id = version_id AND v.status = 'published')
);
CREATE POLICY page_sections_auth_read ON public.page_sections FOR SELECT TO authenticated USING (
  is_sokoon_admin() OR (
    enabled = TRUE
    AND (starts_at IS NULL OR starts_at <= NOW())
    AND (ends_at IS NULL OR ends_at >= NOW())
    AND EXISTS (SELECT 1 FROM public.site_versions v WHERE v.id = version_id AND v.status = 'published')
  )
);
CREATE POLICY page_sections_admin_ins ON public.page_sections FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY page_sections_admin_upd ON public.page_sections FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY page_sections_admin_del ON public.page_sections FOR DELETE TO authenticated USING (is_sokoon_admin());

-- section_blocks
DROP POLICY IF EXISTS section_blocks_public_read ON public.section_blocks;
DROP POLICY IF EXISTS section_blocks_admin_all ON public.section_blocks;
CREATE POLICY section_blocks_anon_read ON public.section_blocks FOR SELECT TO anon USING (enabled = TRUE);
CREATE POLICY section_blocks_auth_read ON public.section_blocks FOR SELECT TO authenticated USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY section_blocks_admin_ins ON public.section_blocks FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY section_blocks_admin_upd ON public.section_blocks FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY section_blocks_admin_del ON public.section_blocks FOR DELETE TO authenticated USING (is_sokoon_admin());

-- content_translations
DROP POLICY IF EXISTS translations_public_read ON public.content_translations;
DROP POLICY IF EXISTS translations_admin_all ON public.content_translations;
CREATE POLICY translations_anon_read ON public.content_translations FOR SELECT TO anon USING (TRUE);
CREATE POLICY translations_auth_read ON public.content_translations FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY translations_admin_ins ON public.content_translations FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY translations_admin_upd ON public.content_translations FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY translations_admin_del ON public.content_translations FOR DELETE TO authenticated USING (is_sokoon_admin());

-- media_assets
DROP POLICY IF EXISTS media_public_read ON public.media_assets;
DROP POLICY IF EXISTS media_admin_all ON public.media_assets;
CREATE POLICY media_anon_read ON public.media_assets FOR SELECT TO anon USING (TRUE);
CREATE POLICY media_auth_read ON public.media_assets FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY media_admin_ins ON public.media_assets FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY media_admin_upd ON public.media_assets FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY media_admin_del ON public.media_assets FOR DELETE TO authenticated USING (is_sokoon_admin());

-- promotional_banners
DROP POLICY IF EXISTS banners_public_read ON public.promotional_banners;
DROP POLICY IF EXISTS banners_admin_all ON public.promotional_banners;
CREATE POLICY banners_anon_read ON public.promotional_banners FOR SELECT TO anon USING (
  visible = TRUE AND (starts_at IS NULL OR starts_at <= NOW()) AND (ends_at IS NULL OR ends_at >= NOW())
);
CREATE POLICY banners_auth_read ON public.promotional_banners FOR SELECT TO authenticated USING (
  is_sokoon_admin() OR (visible = TRUE AND (starts_at IS NULL OR starts_at <= NOW()) AND (ends_at IS NULL OR ends_at >= NOW()))
);
CREATE POLICY banners_admin_ins ON public.promotional_banners FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY banners_admin_upd ON public.promotional_banners FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY banners_admin_del ON public.promotional_banners FOR DELETE TO authenticated USING (is_sokoon_admin());

-- quiz_questions
DROP POLICY IF EXISTS quiz_q_public_read ON public.quiz_questions;
DROP POLICY IF EXISTS quiz_q_admin_all ON public.quiz_questions;
CREATE POLICY quiz_q_anon_read ON public.quiz_questions FOR SELECT TO anon USING (enabled = TRUE);
CREATE POLICY quiz_q_auth_read ON public.quiz_questions FOR SELECT TO authenticated USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY quiz_q_admin_ins ON public.quiz_questions FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_q_admin_upd ON public.quiz_questions FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_q_admin_del ON public.quiz_questions FOR DELETE TO authenticated USING (is_sokoon_admin());

-- quiz_answers
DROP POLICY IF EXISTS quiz_a_public_read ON public.quiz_answers;
DROP POLICY IF EXISTS quiz_a_admin_all ON public.quiz_answers;
CREATE POLICY quiz_a_anon_read ON public.quiz_answers FOR SELECT TO anon USING (enabled = TRUE);
CREATE POLICY quiz_a_auth_read ON public.quiz_answers FOR SELECT TO authenticated USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY quiz_a_admin_ins ON public.quiz_answers FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_a_admin_upd ON public.quiz_answers FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_a_admin_del ON public.quiz_answers FOR DELETE TO authenticated USING (is_sokoon_admin());

-- quiz_recommendation_rules
DROP POLICY IF EXISTS quiz_r_public_read ON public.quiz_recommendation_rules;
DROP POLICY IF EXISTS quiz_r_admin_all ON public.quiz_recommendation_rules;
CREATE POLICY quiz_r_anon_read ON public.quiz_recommendation_rules FOR SELECT TO anon USING (enabled = TRUE);
CREATE POLICY quiz_r_auth_read ON public.quiz_recommendation_rules FOR SELECT TO authenticated USING (is_sokoon_admin() OR enabled = TRUE);
CREATE POLICY quiz_r_admin_ins ON public.quiz_recommendation_rules FOR INSERT TO authenticated WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_r_admin_upd ON public.quiz_recommendation_rules FOR UPDATE TO authenticated USING (is_sokoon_admin()) WITH CHECK (is_sokoon_admin());
CREATE POLICY quiz_r_admin_del ON public.quiz_recommendation_rules FOR DELETE TO authenticated USING (is_sokoon_admin());
