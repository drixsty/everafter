import { z } from "zod";

export const albumCategories = ["couple", "traditions", "details", "guests"] as const;
export type AlbumCategory = (typeof albumCategories)[number];
export type AlbumSource = "guest" | "admin";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_BATCH_PHOTOS = 10;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export interface PublicAlbumPhoto {
  readonly id: string;
  readonly url: string;
  readonly title: string | null;
  readonly uploadedByName: string | null;
  readonly category: AlbumCategory;
  readonly createdAt: string;
}

export interface AdminAlbumPhoto extends PublicAlbumPhoto {
  readonly storagePath: string;
  readonly visible: boolean;
  readonly source: AlbumSource;
}

export const albumMetaSchema = z.object({
  title: z.string().trim().max(120).optional().transform((v) => v || null),
  uploadedByName: z.string().trim().max(80).optional().transform((v) => v || null),
  category: z.enum(albumCategories).default("guests"),
});

export type PhotoFileError = "required" | "invalidType" | "tooLarge";

export function validatePhotoFile(file: { readonly size: number; readonly type: string } | null): PhotoFileError | null {
  if (!file || file.size === 0) return "required";
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) return "invalidType";
  if (file.size > MAX_PHOTO_BYTES) return "tooLarge";
  return null;
}

export function extensionForMime(mime: string): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}
