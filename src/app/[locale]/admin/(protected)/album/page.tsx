import { getTranslations } from "next-intl/server";
import { AdminBoundary } from "@/features/admin-shell/ui/admin-boundary";
import { createSupabaseAlbumAdminRepository } from "@/features/album/infrastructure/supabase-album-repository";
import { AdminAlbumManager } from "@/features/album/ui/admin-album-manager";
import { createSupabaseServerClient } from "@/shared/supabase/server";

async function AdminAlbumContent() {
  const t = await getTranslations("admin");
  const supabase = await createSupabaseServerClient();
  const photos = await createSupabaseAlbumAdminRepository(supabase).listAll();

  return (
    <>
      <h1 className="title-display text-5xl">{t("nav.album")}</h1>
      <AdminAlbumManager photos={photos} />
    </>
  );
}

export default function AdminAlbumPage() {
  return (
    <AdminBoundary>
      <AdminAlbumContent />
    </AdminBoundary>
  );
}
