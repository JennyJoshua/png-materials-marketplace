-- Product images are stored in Supabase Storage; PostgreSQL keeps only their URL and object path.
ALTER TABLE public.product_listings
  ADD COLUMN IF NOT EXISTS image_url varchar(1000),
  ADD COLUMN IF NOT EXISTS image_path varchar(500);

-- Supabase-managed storage relations exist on hosted Supabase. The disposable plain-Postgres
-- CI database intentionally has no Storage service, so only configure the bucket when present.
DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL
     AND to_regclass('storage.objects') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
    ON CONFLICT (id) DO UPDATE
    SET public = EXCLUDED.public,
        file_size_limit = EXCLUDED.file_size_limit,
        allowed_mime_types = EXCLUDED.allowed_mime_types;

    DROP POLICY IF EXISTS "Provider owners upload product images" ON storage.objects;
    CREATE POLICY "Provider owners upload product images"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
      bucket_id = 'product-images'
      AND (storage.foldername(name))[1] = auth.uid()::text
    );

    DROP POLICY IF EXISTS "Provider owners delete product images" ON storage.objects;
    CREATE POLICY "Provider owners delete product images"
    ON storage.objects FOR DELETE TO authenticated
    USING (
      bucket_id = 'product-images'
      AND (storage.foldername(name))[1] = auth.uid()::text
    );
  END IF;
END
$$;
