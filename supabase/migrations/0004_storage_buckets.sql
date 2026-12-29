-- ==============================================================================
-- SOKOON Coffee — Supabase Storage Bucket & Policies
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'sokoon-media',
  'sokoon-media',
  TRUE,
  20971520, -- 20 MB limit
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/svg+xml',
    'video/mp4',
    'video/webm'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Public read for published website media
CREATE POLICY "sokoon_media_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'sokoon-media');

-- Owner-only upload, update, delete
CREATE POLICY "sokoon_media_admin_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'sokoon-media' AND public.is_sokoon_admin());

CREATE POLICY "sokoon_media_admin_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'sokoon-media' AND public.is_sokoon_admin())
  WITH CHECK (bucket_id = 'sokoon-media' AND public.is_sokoon_admin());

CREATE POLICY "sokoon_media_admin_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'sokoon-media' AND public.is_sokoon_admin());
