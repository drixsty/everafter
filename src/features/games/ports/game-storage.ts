import type { SavedGameAnswers } from "../domain/game-answers";
import type { WhoAnswers } from "../who-is-who/domain/who-is-who";

/** Port minimal de persistance des réponses aux jeux (indépendant de localStorage). */
export interface GameAnswersStore {
  load(): SavedGameAnswers | null;
  saveQuiz(score: number, total: number): void;
  clearQuiz(): void;
  saveWho(answers: WhoAnswers): void;
  clearWho(): void;
  subscribe(listener: () => void): () => void;
}
