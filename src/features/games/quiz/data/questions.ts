import type { QuizQuestion } from "../domain/quiz";

/** Les énoncés et choix vivent dans les fichiers de traduction. */
export const quizQuestions: readonly QuizQuestion[] = [
  { id: "days", correctIndex: 2 },
  { id: "dayOne", correctIndex: 0 },
  { id: "origin", correctIndex: 1 },
  { id: "department", correctIndex: 2 },
  { id: "ndop", correctIndex: 1 },
  { id: "vaccine", correctIndex: 0 },
  { id: "entry", correctIndex: 1 },
];
