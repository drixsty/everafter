"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { couple } from "@/config/wedding";
import { cn } from "@/shared/lib/cn";
import {
  answerWho,
  buildWhoSummary,
  countWhoChoices,
  createWhoState,
  previousWho,
  whoPromptIds,
  type WhoChoice,
  type WhoPromptId,
} from "../domain/who-is-who";

const choiceOrder: readonly WhoChoice[] = ["first", "both", "second"];

/** Jeu interactif « Qui des deux ? » (Peter / Cindy / Les deux) avec récapitulatif copiable. */
export function WhoIsWhoGame() {
  const t = useTranslations("games.whoIsWho");
  const [state, setState] = useState(createWhoState);
  const [copied, setCopied] = useState(false);

  const total = whoPromptIds.length;
  const currentId = whoPromptIds[state.index];
  const currentAnswer = state.answers[currentId];
  const progressPct = ((state.finished ? total : state.index) / total) * 100;

  const choiceLabel = (choice: WhoChoice): string => {
    if (choice === "first") return couple.first;
    if (choice === "second") return couple.second;
    return t("both");
  };

  const handleCopy = async () => {
    const prompts = Object.fromEntries(
      whoPromptIds.map((id) => [id, t(`prompts.${id}`)]),
    ) as Record<WhoPromptId, string>;

    const text = buildWhoSummary(
      {
        heading: t("shareHeading", { first: couple.first, second: couple.second }),
        prompts,
        choices: {
          first: couple.first,
          second: couple.second,
          both: t("both"),
        },
      },
      state.answers,
    );

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleRestart = () => {
    setCopied(false);
    setState(createWhoState());
  };

  const header = (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted sm:text-sm">{t("lead")}</p>
        <div className="flex shrink-0 items-center gap-3">
          {!state.finished ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {t("progress", { current: state.index + 1, total })}
            </span>
          ) : null}
          {!state.finished && state.index > 0 ? (
            <button
              type="button"
              onClick={() => setState((prev) => previousWho(prev))}
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted underline underline-offset-4 hover:text-ndop"
            >
              ← {t("prev")}
            </button>
          ) : null}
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

  if (state.finished) {
    const counts = countWhoChoices(state.answers);
    const pct = (value: number) => (counts.total > 0 ? `${(value / counts.total) * 100}%` : "0%");

    return (
      <div className="flex flex-col gap-6">
        {header}
        <div className="flex min-h-[220px] flex-col justify-center gap-6 animate-rise">
          <div className="flex flex-col items-center gap-1 text-center">
            <h3 className="title-display text-2xl text-ndop sm:text-3xl">{t("resultTitle")}</h3>
            <p className="max-w-md text-xs text-zinc sm:text-sm">
              {t("resultNote", { first: couple.first, second: couple.second })}
            </p>
          </div>

          <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
            <div className="flex h-[3px] w-full overflow-hidden bg-line">
              <span className="h-full bg-ndop transition-all" style={{ width: pct(counts.first) }} />
              <span className="h-full bg-gold transition-all" style={{ width: pct(counts.both) }} />
              <span className="h-full bg-sage transition-all" style={{ width: pct(counts.second) }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              <span>{couple.first} · {counts.first}</span>
              <span>{t("both")} · {counts.both}</span>
              <span>{couple.second} · {counts.second}</span>
            </div>
          </div>

          <dl className="mx-auto w-full max-w-xl divide-y divide-line border-y border-line">
            {whoPromptIds.map((id) => {
              const pick = state.answers[id];
              if (!pick) return null;
              return (
                <div key={id} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-xs text-zinc sm:text-sm">{t(`prompts.${id}`)}</dt>
                  <dd className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ndop">
                    {choiceLabel(pick)}
                  </dd>
                </div>
              );
            })}
          </dl>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-9 items-center justify-center rounded-md bg-ndop px-5 text-xs font-medium text-paper transition-colors hover:bg-cobalt"
            >
              {copied ? t("copied") : t("copy")}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-9 items-center justify-center rounded-md border border-line bg-paper px-5 text-xs font-medium text-ink transition-colors hover:border-ndop hover:bg-cream/50"
            >
              {t("restart")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {header}
      <div key={currentId} className="flex min-h-[220px] flex-col items-center justify-center gap-6 text-center animate-rise">
        <h3 className="title-display mx-auto max-w-xl text-2xl text-ndop sm:text-3xl">
          {t(`prompts.${currentId}`)}
        </h3>

        <div className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2">
          {choiceOrder.map((choice) => {
            const selected = currentAnswer === choice;
            return (
              <button
                key={choice}
                type="button"
                onClick={() => setState((prev) => answerWho(prev, currentId, choice))}
                aria-pressed={selected}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-medium transition-colors",
                  selected
                    ? "border-ndop bg-ndop text-paper"
                    : "border-line bg-paper text-ink hover:border-ndop hover:bg-cream/50",
                )}
              >
                {choiceLabel(choice)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
