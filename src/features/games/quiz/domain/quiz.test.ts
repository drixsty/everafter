import { describe, expect, it } from "vitest";
import { quizQuestions } from "../data/questions";
import { createQuizReducer, initialQuizState, rateScore, type QuizAction, type QuizState } from "./quiz";

const reducer = createQuizReducer(quizQuestions);
const play = (actions: QuizAction[]): QuizState => actions.reduce(reducer, initialQuizState);

describe("quiz", () => {
  it("compte une bonne réponse puis passe à la suivante", () => {
    const state = play([{ type: "start" }, { type: "answer", index: quizQuestions[0].correctIndex }, { type: "next" }]);
    expect(state).toMatchObject({ phase: "question", current: 1, score: 1, picked: null });
  });

  it("ignore une seconde réponse à la même question", () => {
    const state = play([{ type: "start" }, { type: "answer", index: 9 }, { type: "answer", index: quizQuestions[0].correctIndex }]);
    expect(state.score).toBe(0);
  });

  it("se termine après la dernière question", () => {
    const actions: QuizAction[] = [{ type: "start" }];
    quizQuestions.forEach((question) => actions.push({ type: "answer", index: question.correctIndex }, { type: "next" }));
    expect(play(actions)).toMatchObject({ phase: "done", score: quizQuestions.length });
  });

  it("note le score", () => {
    expect(rateScore(7, 7)).toBe("perfect");
    expect(rateScore(5, 7)).toBe("good");
    expect(rateScore(2, 7)).toBe("low");
  });
});
