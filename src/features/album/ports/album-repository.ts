import type { AdminAlbumPhoto, AlbumCategory, PublicAlbumPhoto } from "../domain/album-photo";

export interface AlbumReader {
  listPublic(): Promise<PublicAlbumPhoto[]>;
}

export interface AlbumAdminRepository {
  listAll(): Promise<AdminAlbumPhoto[]>;
  setVisibility(id: string, visible: boolean): Promise<void>;
  remove(id: string, storagePath: string): Promise<void>;
  insertAdmin(input: {
    readonly storagePath: string;
    readonly title: string | null;
    readonly category: AlbumCategory;
    readonly visible: boolean;
    readonly createdBy: string;
  }): Promise<void>;
}
