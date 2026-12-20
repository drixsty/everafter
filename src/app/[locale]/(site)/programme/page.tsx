import { getTranslations } from "next-intl/server";
import { weddingDays } from "@/config/wedding";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { DayCard } from "@/features/wedding/ui/day-card";
import { initLocale } from "@/i18n/init-page";
import { ChapterHeader } from "@/shared/ui/chapter-header";
import { Container } from "@/shared/ui/container";

export default async function ProgrammePage() {
  await initLocale();
  const t = await getTranslations("programme");
  const tCommon = await getTranslations("common");

  return (
    <Container className="flex flex-col gap-16 py-20">
      <ChapterHeader
        chapterLabel={tCommon("chapter", { number: t("chapter") })}
        title={t("title")}
        lead={t("lead")}
      />
      <div className="flex flex-col gap-14">
        {weddingDays.map((day) => (
          <DayCard key={day.id} day={day} />
        ))}
      </div>
      <aside className="flex items-start gap-4 bg-snow p-6">
        <HiddenClue id="programme" className="-mt-1" />
        <p className="text-sm leading-relaxed text-zinc">{t("rainNote")}</p>
      </aside>
    </Container>
  );
}
