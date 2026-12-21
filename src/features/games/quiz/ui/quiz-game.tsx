"use client";

import { useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { shuffle } from "@/shared/lib/shuffle";
import { clearQuizScore, saveQuizScore } from "../../infrastructure/local-game-storage";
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

  useEffect(() => {
    if (state.phase === "done") {
      saveQuizScore(state.score, total);
    }
  }, [state.phase, state.score, total]);

  const header = (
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
          <p className="text-[11px] font-medium text-cobalt">{t("savedHint")}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
            <SceneLink
              href="/rsvp"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-cobalt px-6 text-xs font-semibold text-paper shadow-[0_8px_20px_-6px_rgba(39,85,230,0.45)] transition-colors hover:bg-ink"
            >
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper/90" />
              <span>{t("saveToRsvp")}</span>
              <span aria-hidden>→</span>
            </SceneLink>
            <button
              type="button"
              onClick={() => {
                clearQuizScore();
                dispatch({ type: "restart" });
              }}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-paper px-6 text-xs font-medium text-ink ring-1 ring-ink/12 transition-colors hover:bg-ecru"
            >
              {t("restart")}
            </button>
          </div>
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

        <div className="mx-auto grid w-full max-w-xl grid-cols-2 gap-2 sm:gap-2.5">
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
              className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ink px-5 text-xs font-medium text-paper transition-colors hover:bg-cobalt"
            >
              {isLast ? t("finish") : t("next")}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
