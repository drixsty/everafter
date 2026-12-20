import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { localizeQuiz, parseQuizYaml, type QuizLocale } from "../domain/quiz-schema";
import type { QuizSource } from "../ports/quiz-source";

const QUIZ_FILE = path.join(process.cwd(), "content", "quiz.yaml");

/** Lu au build et mis en cache : modifier le YAML puis redéployer suffit. */
async function loadQuiz(locale: QuizLocale) {
  "use cache";
  cacheLife("max");
  const file = parseQuizYaml(await readFile(QUIZ_FILE, "utf8"));
  return { questions: localizeQuiz(file, locale), shuffle: file.shuffle };
}

export const yamlQuizSource: QuizSource = { load: loadQuiz };
