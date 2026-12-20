import { getTranslations } from "next-intl/server";
import { InfosTabs } from "@/features/infos/ui/infos-tabs";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { initLocale } from "@/i18n/init-page";

export default async function InfosPage() {
  await initLocale();
  const t = await getTranslations("infos");

  return (
    <Scene sceneKey="infos" hero={<SceneHero sceneKey="infos" title={t("title")} lead={t("lead")} />}>
      <InfosTabs />
    </Scene>
  );
}
