import { getTranslations } from "next-intl/server";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { StoryViewer } from "@/features/story/ui/story-viewer";
import { initLocale } from "@/i18n/init-page";

/** Page Histoire : en-tête unifié + timeline verticale + récit sans titre doublon + barres pleine largeur. */
export default async function HistoirePage() {
  await initLocale();
  const t = await getTranslations("story");

  return (
    <Scene sceneKey="histoire" hero={<SceneHero sceneKey="histoire" title={t("title")} lead={t("lead")} />}>
      <StoryViewer />

      <aside className="soft-shadow flex items-center justify-between gap-4 rounded-[20px] bg-paper px-6 py-4 ring-1 ring-ink/6">
        <p className="text-xs text-zinc sm:text-sm">{t("note")}</p>
        <HiddenClue id="home" className="shrink-0" />
      </aside>
    </Scene>
  );
}
