import type { QuizQuestion } from "../domain/quiz";
import type { QuizLocale } from "../domain/quiz-schema";

export interface QuizSource {
  load(locale: QuizLocale): Promise<{ readonly questions: readonly QuizQuestion[]; readonly shuffle: boolean }>;
}
