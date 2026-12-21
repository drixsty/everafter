import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";
import { ProgrammeViewer } from "@/features/wedding/ui/programme-viewer";
import { initLocale } from "@/i18n/init-page";

/** Page Programme : timeline verticale à gauche + éventail de cartes cérémonies à droite. */
export default async function ProgrammePage() {
  const locale = await initLocale();
  const [t, wedding] = await Promise.all([
    getTranslations("programme"),
    yamlWeddingSource.load(locale),
  ]);

  return (
    <Scene sceneKey="programme" hero={<SceneHero sceneKey="programme" title={t("title")} lead={t("lead")} />}>
      <ProgrammeViewer days={wedding.days} />

      <aside className="soft-shadow flex items-center justify-between gap-4 rounded-[24px] bg-paper px-6 py-4 ring-1 ring-ink/6">
        <p className="text-xs text-zinc sm:text-sm">{t("rainNote")}</p>
        <HiddenClue id="programme" className="shrink-0" />
      </aside>
    </Scene>
  );
}
