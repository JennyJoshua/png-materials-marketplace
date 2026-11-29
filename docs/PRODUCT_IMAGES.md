# Product images

Product listing images are optional. The application stores image metadata on
`product_listings` and the image object in the Supabase Storage bucket
`product-images`.

## Supported uploads

- JPG, PNG and WebP
- Maximum file size: 5 MB
- Publicly readable images for the public marketplace catalogue
- Uploads are accepted only from signed-in, active product providers
- The server verifies that the listing belongs to the signed-in provider
- Storage object paths begin with the authenticated user's UUID
- Providers can replace images; the previous object is removed after the new
  image URL has been saved successfully

## Deployment

The Prisma migration adds nullable `image_url` and `image_path` columns.
On hosted Supabase, where the Storage schema is present, the same migration
creates or configures the public bucket and owner-scoped upload/delete policies.
The plain PostgreSQL CI database does not run the Supabase Storage service, so
the Storage setup is conditionally skipped there.

Do not apply the production migration or deploy the feature until the pull
request has passed CI and received explicit approval.
