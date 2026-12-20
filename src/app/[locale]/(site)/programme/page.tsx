import { getTranslations } from "next-intl/server";
import { weddingDays } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { DayCard } from "@/features/wedding/ui/day-card";
import { initLocale } from "@/i18n/init-page";

export default async function ProgrammePage() {
  await initLocale();
  const t = await getTranslations("programme");

  return (
    <Scene sceneKey="programme" hero={<SceneHero sceneKey="programme" title={t("title")} lead={t("lead")} />}>
      <ol className="relative flex flex-col gap-6 before:absolute before:bottom-6 before:left-[18px] before:top-6 before:w-0.5 before:bg-ink/15 sm:gap-8">
        {weddingDays.map((day) => (
          <li key={day.id}>
            <DayCard day={day} />
          </li>
        ))}
      </ol>
      <aside className="reveal flex items-start gap-4 rounded-[28px] border-2 border-dashed border-ink/40 bg-paper/60 p-6">
        <HiddenClue id="programme" className="-mt-1" />
        <p className="text-sm leading-relaxed text-zinc">{t("rainNote")}</p>
      </aside>
    </Scene>
  );
}
