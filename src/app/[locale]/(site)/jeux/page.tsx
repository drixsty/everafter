import { getTranslations } from "next-intl/server";
import { ClueBoard } from "@/features/clues/ui/clue-board";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { MemoryGame } from "@/features/games/memory/ui/memory-game";
import { yamlQuizSource } from "@/features/games/quiz/infrastructure/yaml-quiz-source";
import { QuizGame } from "@/features/games/quiz/ui/quiz-game";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { initLocale } from "@/i18n/init-page";
import { Section } from "@/shared/ui/section";

export default async function GamesPage() {
  const locale = await initLocale();
  const t = await getTranslations("games");
  const tCommon = await getTranslations("common");
  const quiz = await yamlQuizSource.load(locale);

  return (
    <Scene sceneKey="jeux" hero={<SceneHero sceneKey="jeux" title={t("title")} lead={t("lead")} />}>
      <Section shot={tCommon("bonus", { number: "01" })} title={t("clues.title")}>
        <ClueBoard />
      </Section>
      <Section shot={tCommon("bonus", { number: "02" })} title={t("quiz.title")} aside={<HiddenClue id="jeux" />}>
        <div className="flex flex-col gap-6">
          <p>{t("quiz.lead")}</p>
          <QuizGame questions={quiz.questions} shuffleQuestions={quiz.shuffle} />
        </div>
      </Section>
      <Section shot={tCommon("bonus", { number: "03" })} title={t("memory.title")}>
        <div className="flex flex-col gap-6">
          <p>{t("memory.lead")}</p>
          <MemoryGame />
        </div>
      </Section>
    </Scene>
  );
}
