import { getTranslations } from "next-intl/server";
import { ClueBoard } from "@/features/clues/ui/clue-board";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { MemoryGame } from "@/features/games/memory/ui/memory-game";
import { QuizGame } from "@/features/games/quiz/ui/quiz-game";
import { initLocale } from "@/i18n/init-page";
import { ChapterHeader } from "@/shared/ui/chapter-header";
import { Container } from "@/shared/ui/container";
import { Section } from "@/shared/ui/section";

export default async function GamesPage() {
  await initLocale();
  const t = await getTranslations("games");
  const tCommon = await getTranslations("common");

  return (
    <Container className="flex flex-col gap-20 py-20">
      <ChapterHeader chapterLabel={tCommon("chapter", { number: t("chapter") })} title={t("title")} lead={t("lead")} />
      <Section title={t("clues.title")}>
        <ClueBoard />
      </Section>
      <Section title={t("quiz.title")} aside={<HiddenClue id="jeux" />}>
        <div className="flex flex-col gap-6">
          <p>{t("quiz.lead")}</p>
          <QuizGame />
        </div>
      </Section>
      <Section title={t("memory.title")}>
        <div className="flex flex-col gap-6">
          <p>{t("memory.lead")}</p>
          <MemoryGame />
        </div>
      </Section>
    </Container>
  );
}
