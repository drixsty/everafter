"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAccess } from "@/features/staff/application/require-access";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import {
  albumMetaSchema,
  extensionForMime,
  MAX_BATCH_PHOTOS,
  validatePhotoFile,
  type PhotoFileError,
} from "../domain/album-photo";
import { ALBUM_BUCKET, createSupabaseAlbumAdminRepository } from "../infrastructure/supabase-album-repository";

export type UploadPhotoState =
  | { readonly status: "idle" }
  | { readonly status: "success"; readonly count?: number; readonly failed?: number }
  | { readonly status: "error"; readonly reason: PhotoFileError | "tooMany" | "unavailable" | "server" };

const uuidSchema = z.string().uuid();

const revalidateAlbum = () => {
  revalidatePath("/[locale]/album", "page");
  revalidatePath("/[locale]/admin", "layout");
};

export async function uploadGuestPhotoAction(
  _prev: UploadPhotoState,
  formData: FormData,
): Promise<UploadPhotoState> {
  if (!isSupabaseConfigured()) return { status: "error", reason: "unavailable" };

  const rawMulti = formData.getAll("files");
  const rawSingle = formData.get("file");
  const candidates = rawMulti.length > 0 ? rawMulti : rawSingle ? [rawSingle] : [];
  const files = candidates.filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (files.length === 0) return { status: "error", reason: "required" };
  if (files.length > MAX_BATCH_PHOTOS) return { status: "error", reason: "tooMany" };

  const meta = albumMetaSchema.safeParse({
    title: formData.get("title") ?? undefined,
    uploadedByName: formData.get("uploadedByName") ?? undefined,
    category: formData.get("category") ?? "guests",
  });
  if (!meta.success) return { status: "error", reason: "server" };

  const supabase = await createSupabaseServerClient();
  let uploaded = 0;
  let failed = 0;
  let firstFileError: PhotoFileError | null = null;

  for (const file of files) {
    const fileError = validatePhotoFile(file);
    if (fileError) {
      failed += 1;
      firstFileError ??= fileError;
      continue;
    }

    const storagePath = `guests/${randomUUID()}.${extensionForMime(file.type)}`;
    const { error: uploadError } = await supabase.storage
      .from(ALBUM_BUCKET)
      .upload(storagePath, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      failed += 1;
      continue;
    }

    const { error: rpcError } = await supabase.rpc("submit_album_photo", {
      p_storage_path: storagePath,
      p_title: meta.data.title,
      p_uploaded_by_name: meta.data.uploadedByName,
      p_category: meta.data.category,
    });

    if (rpcError) {
      await supabase.storage.from(ALBUM_BUCKET).remove([storagePath]);
      failed += 1;
      continue;
    }

    uploaded += 1;
  }

  if (uploaded === 0) {
    return { status: "error", reason: firstFileError ?? "server" };
  }

  revalidateAlbum();
  return { status: "success", count: uploaded, failed };
}

export async function uploadAdminPhotoAction(
  _prev: UploadPhotoState,
  formData: FormData,
): Promise<UploadPhotoState> {
  await requireAccess("admin");
  if (!isSupabaseConfigured()) return { status: "error", reason: "unavailable" };

  const file = formData.get("file");
  if (!(file instanceof File)) return { status: "error", reason: "required" };
  const fileError = validatePhotoFile(file);
  if (fileError) return { status: "error", reason: fileError };

  const meta = albumMetaSchema.safeParse({
    title: formData.get("title") ?? undefined,
    category: formData.get("category") ?? "couple",
  });
  if (!meta.success) return { status: "error", reason: "server" };

  const supabase = await createSupabaseServerClient();
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) return { status: "error", reason: "server" };

  const visible = formData.get("visible") === "on";
  const storagePath = `admin/${randomUUID()}.${extensionForMime(file.type)}`;

  const { error: uploadError } = await supabase.storage
    .from(ALBUM_BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });
  if (uploadError) return { status: "error", reason: "server" };

  try {
    await createSupabaseAlbumAdminRepository(supabase).insertAdmin({
      storagePath,
      title: meta.data.title,
      category: meta.data.category,
      visible,
      createdBy: userId,
    });
  } catch {
    await supabase.storage.from(ALBUM_BUCKET).remove([storagePath]);
    return { status: "error", reason: "server" };
  }

  revalidateAlbum();
  return { status: "success" };
}

export async function togglePhotoVisibilityAction(formData: FormData): Promise<void> {
  await requireAccess("admin");
  const id = uuidSchema.safeParse(formData.get("id"));
  if (!id.success) return;
  const visible = formData.get("visible") === "true";

  const supabase = await createSupabaseServerClient();
  await createSupabaseAlbumAdminRepository(supabase).setVisibility(id.data, visible);
  revalidateAlbum();
}

export async function deletePhotoAction(formData: FormData): Promise<void> {
  await requireAccess("admin");
  const id = uuidSchema.safeParse(formData.get("id"));
  const storagePath = z.string().min(3).max(300).safeParse(formData.get("storagePath"));
  if (!id.success || !storagePath.success) return;

  const supabase = await createSupabaseServerClient();
  await createSupabaseAlbumAdminRepository(supabase).remove(id.data, storagePath.data);
  revalidateAlbum();
}
