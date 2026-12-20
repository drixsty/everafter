import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/supabase/database.types";
import type { AdminAlbumPhoto, PublicAlbumPhoto } from "../domain/album-photo";
import type { AlbumAdminRepository, AlbumReader } from "../ports/album-repository";

export const ALBUM_BUCKET = "album";

const publicUrlFor = (client: SupabaseClient<Database>, storagePath: string): string =>
  client.storage.from(ALBUM_BUCKET).getPublicUrl(storagePath).data.publicUrl;

export function createSupabaseAlbumReader(client: SupabaseClient<Database>): AlbumReader {
  return {
    async listPublic(): Promise<PublicAlbumPhoto[]> {
      const { data, error } = await client.rpc("list_public_album_photos");
      if (error || !data) return [];
      return data.map((row) => ({
        id: row.id,
        url: publicUrlFor(client, row.storage_path),
        title: row.title,
        uploadedByName: row.uploaded_by_name,
        category: row.category,
        createdAt: row.created_at,
      }));
    },
  };
}

export function createSupabaseAlbumAdminRepository(client: SupabaseClient<Database>): AlbumAdminRepository {
  return {
    async listAll(): Promise<AdminAlbumPhoto[]> {
      const { data, error } = await client
        .from("album_photos")
        .select("id, storage_path, title, uploaded_by_name, category, visible, source, created_at")
        .order("created_at", { ascending: false });
      if (error || !data) return [];
      return data.map((row) => ({
        id: row.id,
        storagePath: row.storage_path,
        url: publicUrlFor(client, row.storage_path),
        title: row.title,
        uploadedByName: row.uploaded_by_name,
        category: row.category,
        visible: row.visible,
        source: row.source,
        createdAt: row.created_at,
      }));
    },
    async setVisibility(id, visible) {
      const { error } = await client.from("album_photos").update({ visible }).eq("id", id);
      if (error) throw new Error(error.message);
    },
    async remove(id, storagePath) {
      await client.storage.from(ALBUM_BUCKET).remove([storagePath]);
      const { error } = await client.from("album_photos").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    async insertAdmin({ storagePath, title, category, visible, createdBy }) {
      const { error } = await client.from("album_photos").insert({
        storage_path: storagePath,
        title,
        uploaded_by_name: null,
        category,
        visible,
        source: "admin",
        created_by: createdBy,
      });
      if (error) throw new Error(error.message);
    },
  };
}
