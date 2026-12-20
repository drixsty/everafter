"use client";

import { useEffect, useMemo, useReducer, useState } from "react";
import { useTranslations } from "next-intl";
import { shuffle } from "@/shared/lib/shuffle";
import { Button } from "@/shared/ui/button";
import { MonoLabel } from "@/shared/ui/mono-label";
import { createQuizReducer, initialQuizState, rateScore, type QuizQuestion } from "../domain/quiz";
import { QuizOption } from "./quiz-option";

interface QuizGameProps {
  readonly questions: readonly QuizQuestion[];
  readonly shuffleQuestions?: boolean;
}

/** Le quiz : les questions viennent de content/quiz.yaml, la mécanique du domaine. */
export function QuizGame({ questions, shuffleQuestions = false }: QuizGameProps) {
  const t = useTranslations("games.quiz");
  const [deck, setDeck] = useState(questions);
  const reducer = useMemo(() => createQuizReducer(deck), [deck]);
  const [state, dispatch] = useReducer(reducer, initialQuizState);
  const total = deck.length;

  useEffect(() => {
    // Mélange côté navigateur uniquement, pour garder un rendu serveur stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (shuffleQuestions) setDeck(shuffle(questions));
  }, [questions, shuffleQuestions]);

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
        <span className="title-display text-8xl">{t("score", { score: state.score, total })}</span>
        <p className="text-zinc">{t(`results.${rateScore(state.score, total)}`)}</p>
        <Button variant="ghost" className="self-start" onClick={() => dispatch({ type: "restart" })}>
          {t("restart")}
        </Button>
      </div>
    );
  }

  const question = deck[state.current];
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
      <h3 className="title-display text-3xl sm:text-4xl">{question.prompt}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {question.options.map((label, index) => (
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
            {question.explanation}
          </p>
          <Button className="self-start" onClick={() => dispatch({ type: "next" })}>
            {isLast ? t("finish") : t("next")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
