/** Une question localisée, issue de content/quiz.yaml. */
export interface QuizQuestion {
  readonly id: string;
  readonly correctIndex: number;
  readonly prompt: string;
  readonly options: readonly string[];
  readonly explanation: string;
}

export type QuizPhase = "intro" | "question" | "answered" | "done";

export interface QuizState {
  readonly phase: QuizPhase;
  readonly current: number;
  readonly score: number;
  readonly picked: number | null;
}

export type QuizAction =
  | { readonly type: "start" }
  | { readonly type: "answer"; readonly index: number }
  | { readonly type: "next" }
  | { readonly type: "restart" };

export const initialQuizState: QuizState = { phase: "intro", current: 0, score: 0, picked: null };

/** Machine à états du quiz, sans effet de bord. */
export const createQuizReducer =
  (questions: readonly QuizQuestion[]) =>
  (state: QuizState, action: QuizAction): QuizState => {
    switch (action.type) {
      case "start":
      case "restart":
        return { ...initialQuizState, phase: "question" };
      case "answer": {
        if (state.phase !== "question") return state;
        const isRight = questions[state.current]?.correctIndex === action.index;
        return { ...state, phase: "answered", picked: action.index, score: state.score + (isRight ? 1 : 0) };
      }
      case "next": {
        if (state.phase !== "answered") return state;
        const isLast = state.current >= questions.length - 1;
        return isLast
          ? { ...state, phase: "done", picked: null }
          : { ...state, phase: "question", current: state.current + 1, picked: null };
      }
    }
  };

export type QuizRating = "perfect" | "good" | "low";

export const rateScore = (score: number, total: number): QuizRating => {
  if (score === total) return "perfect";
  return score / total >= 0.6 ? "good" : "low";
};
