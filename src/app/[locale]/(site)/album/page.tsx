import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { createSupabaseAlbumReader } from "@/features/album/infrastructure/supabase-album-repository";
import { PhotoAlbum } from "@/features/album/ui/photo-album";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { initLocale } from "@/i18n/init-page";
import { isSupabaseConfigured } from "@/shared/supabase/env";
import { createSupabaseServerClient } from "@/shared/supabase/server";

async function AlbumContent() {
  if (!isSupabaseConfigured()) return <PhotoAlbum photos={[]} />;
  const supabase = await createSupabaseServerClient();
  const photos = await createSupabaseAlbumReader(supabase).listPublic();
  return <PhotoAlbum photos={photos} />;
}

export default async function AlbumPage() {
  await initLocale();
  const t = await getTranslations("album");

  return (
    <Scene sceneKey="album" hero={<SceneHero sceneKey="album" title={t("title")} lead={t("lead")} />}>
      <Suspense fallback={<PhotoAlbum photos={[]} />}>
        <AlbumContent />
      </Suspense>
    </Scene>
  );
}
