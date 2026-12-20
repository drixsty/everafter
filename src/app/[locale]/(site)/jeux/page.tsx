import { getTranslations } from "next-intl/server";
import { ClueBoard } from "@/features/clues/ui/clue-board";
import { HiddenClue } from "@/features/clues/ui/hidden-clue";
import { yamlQuizSource } from "@/features/games/quiz/infrastructure/yaml-quiz-source";
import { QuizGame } from "@/features/games/quiz/ui/quiz-game";
import { GamesTabs } from "@/features/games/ui/games-tabs";
import { WhoIsWhoGame } from "@/features/games/who-is-who/ui/who-is-who-game";
import { Scene } from "@/features/journey/ui/scene";
import { SceneHero } from "@/features/journey/ui/scene-hero";
import { initLocale } from "@/i18n/init-page";

export default async function GamesPage() {
  const locale = await initLocale();
  const t = await getTranslations("games");
  const quiz = await yamlQuizSource.load(locale);

  return (
    <Scene sceneKey="jeux" hero={<SceneHero sceneKey="jeux" title={t("title")} lead={t("lead")} />}>
      <GamesTabs
        clues={<ClueBoard />}
        quiz={
          <QuizGame
            questions={quiz.questions}
            shuffleQuestions={quiz.shuffle}
            clue={<HiddenClue id="jeux" />}
          />
        }
        whoIsWho={<WhoIsWhoGame />}
      />
    </Scene>
  );
}
