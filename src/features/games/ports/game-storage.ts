import type { SavedGameAnswers } from "../domain/game-answers";
import type { WhoAnswers } from "../who-is-who/domain/who-is-who";

/** Port minimal de persistance des réponses aux jeux (indépendant de localStorage). */
export interface GameAnswersStore {
  load(allowedWhoIds?: readonly string[]): SavedGameAnswers | null;
  saveQuiz(score: number, total: number, allowedWhoIds?: readonly string[]): void;
  clearQuiz(allowedWhoIds?: readonly string[]): void;
  saveWho(answers: WhoAnswers, allowedWhoIds?: readonly string[]): void;
  clearWho(allowedWhoIds?: readonly string[]): void;
  subscribe(listener: () => void): () => void;
}
