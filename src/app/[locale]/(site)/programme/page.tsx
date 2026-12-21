import { getTranslations } from "next-intl/server";
import { weddingDays } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { ProgrammeViewer } from "@/features/wedding/ui/programme-viewer";
import { initLocale } from "@/i18n/init-page";

/** Page Programme : timeline verticale à gauche + éventail de cartes cérémonies à droite. */
export default async function ProgrammePage() {
  await initLocale();
  const t = await getTranslations("programme");

  return (
    <Scene sceneKey="programme" hero={<SceneHero sceneKey="programme" title={t("title")} lead={t("lead")} />}>
      <ProgrammeViewer days={weddingDays} />

      <aside className="soft-shadow flex items-center justify-between gap-4 rounded-[24px] bg-paper px-6 py-4 ring-1 ring-ink/6">
        <p className="text-xs text-zinc sm:text-sm">{t("rainNote")}</p>
        <HiddenClue id="programme" className="shrink-0" />
      </aside>
    </Scene>
  );
}
