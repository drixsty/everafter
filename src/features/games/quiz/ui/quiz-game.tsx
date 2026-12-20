"use client";

import { useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { shuffle } from "@/shared/lib/shuffle";
import { createQuizReducer, initialQuizState, rateScore, type QuizQuestion } from "../domain/quiz";
import { QuizOption } from "./quiz-option";

interface QuizGameProps {
  readonly questions: readonly QuizQuestion[];
  readonly shuffleQuestions?: boolean;
  readonly clue?: ReactNode;
}

/** Le quiz : même gabarit d'en-tête, barre de progression et boutons que les autres jeux. */
export function QuizGame({ questions, shuffleQuestions = false, clue }: QuizGameProps) {
  const t = useTranslations("games.quiz");
  const [deck, setDeck] = useState(questions);
  const reducer = useMemo(() => createQuizReducer(deck), [deck]);
  const [state, dispatch] = useReducer(reducer, { ...initialQuizState, phase: "question" });
  const total = deck.length;

  useEffect(() => {
    // Mélange côté navigateur uniquement, pour garder un rendu serveur stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (shuffleQuestions) setDeck(shuffle(questions));
  }, [questions, shuffleQuestions]);

  const progressPct =
    state.phase === "done" ? 100 : ((state.current + (state.phase === "answered" ? 1 : 0)) / total) * 100;

  const header = (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted sm:text-sm">{t("lead")}</p>
        <div className="flex shrink-0 items-center gap-3">
          {state.phase !== "done" ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t("progress", { current: state.current + 1, total })}
            </span>
          ) : null}
          {clue}
        </div>
      </div>
      <div className="h-[2px] w-full overflow-hidden bg-line">
        <div
          className="h-full bg-ndop transition-all duration-300 ease-soft"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );

  if (state.phase === "done") {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-center animate-rise">
          <span className="title-display text-5xl text-ndop sm:text-6xl">
            {t("score", { score: state.score, total })}
          </span>
          <p className="max-w-md text-sm text-zinc">
            {t(`results.${rateScore(state.score, total)}`)}
          </p>
          <button
            type="button"
            onClick={() => dispatch({ type: "restart" })}
            className="mt-2 inline-flex min-h-9 items-center justify-center rounded-md bg-ndop px-5 text-xs font-medium text-paper transition-colors hover:bg-cobalt"
          >
            {t("restart")}
          </button>
        </div>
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
    <div className="flex flex-col gap-6">
      {header}
      <div key={question.id} className="flex min-h-[220px] flex-col justify-center gap-6 animate-rise">
        <h3 className="title-display mx-auto max-w-xl text-center text-2xl text-ndop sm:text-3xl">
          {question.prompt}
        </h3>

        <div className="mx-auto grid w-full max-w-xl gap-2 sm:grid-cols-2">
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
          <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-between gap-3 border-t border-line pt-4 sm:flex-row">
            <p className="text-xs leading-relaxed text-zinc sm:text-sm">
              <strong className="text-ink">
                {state.picked === question.correctIndex ? t("correct") : t("wrong")}
              </strong>{" "}
              {question.explanation}
            </p>
            <button
              type="button"
              onClick={() => dispatch({ type: "next" })}
              className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-md bg-ndop px-4 text-xs font-medium text-paper transition-colors hover:bg-cobalt"
            >
              {isLast ? t("finish") : t("next")}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
