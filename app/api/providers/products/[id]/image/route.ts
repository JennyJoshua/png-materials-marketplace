import { requireApiAccess } from "@/lib/auth/guards";
import { getOwnedActiveProvider } from "@/lib/auth/provider-access";
import { prisma } from "@/lib/db/prisma";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { jsonError, jsonOk, sameOriginError } from "@/lib/security/http";
import { writeAuditLogOrThrow } from "@/lib/security/audit";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const originError = sameOriginError(request);
  if (originError) return originError;

  const { user, response } = await requireApiAccess(["SUPPLIER"]);
  if (response) return response;
  const provider = await getOwnedActiveProvider(user);
  if (!provider || provider.providerType === "SERVICES") {
    return jsonError(403, "PRODUCT_PROVIDER_REQUIRED", "An active product provider profile is required.");
  }

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return jsonError(404, "LISTING_NOT_FOUND", "Product listing not found.");
  }

  const listing = await prisma.productListing.findFirst({
    where: { id, providerProfileId: provider.id, listingStatus: { in: ["DRAFT", "ACTIVE"] } },
    select: { id: true, imagePath: true },
  });
  if (!listing) return jsonError(404, "LISTING_NOT_FOUND", "Editable product listing not found.");

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError(400, "INVALID_UPLOAD", "Choose an image file to upload.");
  }
  const file = formData.get("file");
  if (!(file instanceof File)) return jsonError(400, "INVALID_UPLOAD", "Choose an image file to upload.");
  const extension = MIME_EXTENSIONS[file.type];
  if (!extension) return jsonError(400, "INVALID_IMAGE_TYPE", "Use a JPG, PNG or WebP image.");
  if (file.size < 1 || file.size > MAX_IMAGE_BYTES) {
    return jsonError(400, "IMAGE_TOO_LARGE", "Product images must be no larger than 5 MB.");
  }

  const supabase = await createSupabaseServerClient();
  const path = user.id + "/" + listing.id + "/" + crypto.randomUUID() + "." + extension;
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (uploadError) return jsonError(502, "IMAGE_UPLOAD_FAILED", "The product image could not be uploaded. Please try again.");

  const { data } = supabase.storage.from("product-images").getPublicUrl(path);
  try {
    await prisma.$transaction(async (tx) => {
      await tx.productListing.update({
        where: { id: listing.id },
        data: { imageUrl: data.publicUrl, imagePath: path },
      });
      await writeAuditLogOrThrow(tx, {
        userId: user.id,
        action: "PRODUCT_IMAGE_UPLOADED",
        resourceType: "product_listing",
        resourceId: listing.id,
        metadata: { mimeType: file.type, sizeBytes: file.size },
        request,
      });
    });
  } catch {
    await supabase.storage.from("product-images").remove([path]);
    return jsonError(500, "IMAGE_SAVE_FAILED", "The image uploaded but could not be attached to the listing.");
  }

  if (listing.imagePath && listing.imagePath.startsWith(user.id + "/")) {
    await supabase.storage.from("product-images").remove([listing.imagePath]);
  }

  return jsonOk({ imageUrl: data.publicUrl });
}


export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const originError = sameOriginError(request);
  if (originError) return originError;

  const { user, response } = await requireApiAccess(["SUPPLIER"]);
  if (response) return response;
  const provider = await getOwnedActiveProvider(user);
  if (!provider || provider.providerType === "SERVICES") {
    return jsonError(403, "PRODUCT_PROVIDER_REQUIRED", "An active product provider profile is required.");
  }

  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return jsonError(404, "LISTING_NOT_FOUND", "Product listing not found.");

  const listing = await prisma.productListing.findFirst({
    where: { id, providerProfileId: provider.id, listingStatus: { in: ["DRAFT", "ACTIVE"] } },
    select: { id: true, imagePath: true },
  });
  if (!listing) return jsonError(404, "LISTING_NOT_FOUND", "Editable product listing not found.");

  await prisma.$transaction(async (tx) => {
    await tx.productListing.update({ where: { id: listing.id }, data: { imageUrl: null, imagePath: null } });
    await writeAuditLogOrThrow(tx, {
      userId: user.id,
      action: "PRODUCT_IMAGE_REMOVED",
      resourceType: "product_listing",
      resourceId: listing.id,
      metadata: {},
      request,
    });
  });

  if (listing.imagePath && listing.imagePath.startsWith(user.id + "/")) {
    const supabase = await createSupabaseServerClient();
    await supabase.storage.from("product-images").remove([listing.imagePath]);
  }

  return jsonOk({ removed: true });
}
