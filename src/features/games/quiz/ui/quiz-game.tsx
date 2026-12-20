"use client";

import { useMemo, useReducer } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";
import { MonoLabel } from "@/shared/ui/mono-label";
import { quizQuestions } from "../data/questions";
import { createQuizReducer, initialQuizState, rateScore } from "../domain/quiz";
import { QuizOption } from "./quiz-option";

export function QuizGame() {
  const t = useTranslations("games.quiz");
  const reducer = useMemo(() => createQuizReducer(quizQuestions), []);
  const [state, dispatch] = useReducer(reducer, initialQuizState);
  const total = quizQuestions.length;

  if (state.phase === "intro") {
    return (
      <Button className="self-start" onClick={() => dispatch({ type: "start" })}>
        {t("start")}
      </Button>
    );
  }

  if (state.phase === "done") {
    return (
      <div className="flex flex-col gap-4 animate-rise">
        <span className="font-display text-8xl font-bold">{t("score", { score: state.score, total })}</span>
        <p className="text-zinc">{t(`results.${rateScore(state.score, total)}`)}</p>
        <Button variant="ghost" className="self-start" onClick={() => dispatch({ type: "restart" })}>
          {t("restart")}
        </Button>
      </div>
    );
  }

  const question = quizQuestions[state.current];
  const options = t.raw(`questions.${question.id}.options`) as string[];
  const answered = state.phase === "answered";
  const isLast = state.current === total - 1;

  const optionState = (index: number) => {
    if (!answered) return "idle" as const;
    if (index === question.correctIndex) return "right" as const;
    return index === state.picked ? ("wrong" as const) : ("dimmed" as const);
  };

  return (
    <div key={question.id} className="flex flex-col gap-5 animate-rise">
      <MonoLabel>{t("progress", { current: state.current + 1, total })}</MonoLabel>
      <h3 className="font-display text-3xl font-bold uppercase">{t(`questions.${question.id}.prompt`)}</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((label, index) => (
          <QuizOption
            key={label}
            label={label}
            index={index}
            state={optionState(index)}
            disabled={answered}
            onPick={(picked) => dispatch({ type: "answer", index: picked })}
          />
        ))}
      </div>
      {answered ? (
        <div className="flex flex-col gap-3">
          <p className="text-zinc">
            <strong className="text-ink">{state.picked === question.correctIndex ? t("correct") : t("wrong")}</strong>{" "}
            {t(`questions.${question.id}.explanation`)}
          </p>
          <Button className="self-start" onClick={() => dispatch({ type: "next" })}>
            {isLast ? t("finish") : t("next")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
