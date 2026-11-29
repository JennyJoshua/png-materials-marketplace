-- Product images are stored in Supabase Storage; PostgreSQL keeps only their URL and object path.
ALTER TABLE public.product_listings
  ADD COLUMN IF NOT EXISTS image_url varchar(1000),
  ADD COLUMN IF NOT EXISTS image_path varchar(500);

-- Public read access is intentional for catalogue product photos.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- A signed-in user may upload only into their own UUID-prefixed folder.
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
