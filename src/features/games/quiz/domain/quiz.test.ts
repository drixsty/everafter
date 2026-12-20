import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createQuizReducer, initialQuizState, rateScore, type QuizAction, type QuizQuestion, type QuizState } from "./quiz";
import { localizeQuiz, parseQuizYaml } from "./quiz-schema";

const file = parseQuizYaml(readFileSync("content/quiz.yaml", "utf8"));
const questions: readonly QuizQuestion[] = localizeQuiz(file, "fr");
const reducer = createQuizReducer(questions);
const play = (actions: QuizAction[]): QuizState => actions.reduce(reducer, initialQuizState);

describe("content/quiz.yaml", () => {
  it("est valide et complet dans les deux langues", () => {
    expect(questions.length).toBeGreaterThan(0);
    expect(localizeQuiz(file, "en")).toHaveLength(questions.length);
  });

  it("refuse une bonne réponse qui n'existe pas", () => {
    const broken = `version: 1\nquestions:\n  - id: x\n    answer: 5\n    fr: { prompt: a, options: [b, c], explanation: d }\n    en: { prompt: a, options: [b, c], explanation: d }\n`;
    expect(() => parseQuizYaml(broken)).toThrow(/answer/);
  });

  it("refuse deux questions avec le même id", () => {
    const block = `  - id: x\n    answer: 0\n    fr: { prompt: a, options: [b, c], explanation: d }\n    en: { prompt: a, options: [b, c], explanation: d }\n`;
    expect(() => parseQuizYaml(`version: 1\nquestions:\n${block}${block}`)).toThrow(/unique/);
  });
});

describe("quiz", () => {
  it("compte une bonne réponse puis passe à la suivante", () => {
    const state = play([{ type: "start" }, { type: "answer", index: questions[0].correctIndex }, { type: "next" }]);
    expect(state).toMatchObject({ phase: "question", current: 1, score: 1, picked: null });
  });

  it("ignore une seconde réponse à la même question", () => {
    const state = play([{ type: "start" }, { type: "answer", index: 9 }, { type: "answer", index: questions[0].correctIndex }]);
    expect(state.score).toBe(0);
  });

  it("se termine après la dernière question", () => {
    const actions: QuizAction[] = [{ type: "start" }];
    questions.forEach((question) => actions.push({ type: "answer", index: question.correctIndex }, { type: "next" }));
    expect(play(actions)).toMatchObject({ phase: "done", score: questions.length });
  });

  it("note le score", () => {
    expect(rateScore(7, 7)).toBe("perfect");
    expect(rateScore(5, 7)).toBe("good");
    expect(rateScore(2, 7)).toBe("low");
  });
});
