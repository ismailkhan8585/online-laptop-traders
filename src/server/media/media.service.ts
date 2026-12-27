import "server-only";
import { prisma } from "@/lib/prisma";
import { HttpError } from "../http-error";

export const ALLOWED_IMAGE_TYPES = ["image/webp", "image/jpeg", "image/png", "image/avif", "image/gif"] as const;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/** Stores an uploaded image in the database and returns its storage key ("media/<id>", served by /media/<id>). */
export async function storeImage(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    throw HttpError.badRequest("Only WebP, JPEG, PNG, AVIF or GIF images can be uploaded.");
  }
  if (file.size > MAX_IMAGE_BYTES) throw new HttpError(413, "Images must be 4 MB or smaller.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const row = await prisma.storedFile.create({
    data: { mimeType: file.type, size: bytes.byteLength, data: bytes },
    select: { id: true },
  });
  return `media/${row.id}`;
}

export function getStoredFile(id: string) {
  return prisma.storedFile.findUnique({ where: { id } });
}
