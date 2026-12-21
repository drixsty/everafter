"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useWedding } from "@/features/wedding/ui/wedding-provider";
import { SceneLink } from "@/features/journey/ui/scene-link";
import { cn } from "@/shared/lib/cn";
import { shuffle } from "@/shared/lib/shuffle";
import { clearWhoAnswers, loadGameAnswers, saveWhoAnswers } from "../../infrastructure/local-game-storage";
import {
  answerWho,
  buildWhoSummary,
  countWhoChoices,
  createWhoState,
  previousWho,
  whoPromptIds,
  type WhoChoice,
  type WhoPrompt,
} from "../domain/who-is-who";

const choiceOrder: readonly WhoChoice[] = ["first", "both", "second"];

interface WhoIsWhoGameProps {
  readonly prompts?: readonly WhoPrompt[];
  readonly shuffleQuestions?: boolean;
}

/** Jeu interactif « Qui des deux ? » (Peter / Cindy / Les deux) avec récapitulatif copiable. */
export function WhoIsWhoGame({ prompts, shuffleQuestions = false }: WhoIsWhoGameProps = {}) {
  const t = useTranslations("games.whoIsWho");
  const { couple } = useWedding();
  const fallbackPrompts = useMemo<readonly WhoPrompt[]>(
    () => whoPromptIds.map((id) => ({ id, prompt: t(`prompts.${id}`) })),
    [t],
  );
  const sourcePrompts = prompts ?? fallbackPrompts;
  const [deck, setDeck] = useState<readonly WhoPrompt[]>(sourcePrompts);
  const [state, setState] = useState(createWhoState);
  const [copied, setCopied] = useState(false);

  const promptIds = useMemo(() => deck.map((item) => item.id), [deck]);
  const promptMap = useMemo(
    () => Object.fromEntries(deck.map((item) => [item.id, item.prompt])) as Record<string, string>,
    [deck],
  );
  const total = deck.length;
  const safeIndex = Math.min(state.index, Math.max(0, total - 1));
  const current = deck[safeIndex];
  const currentAnswer = current ? state.answers[current.id] : undefined;

  useEffect(() => {
    // Mélange côté navigateur uniquement, pour garder un rendu serveur stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDeck(shuffleQuestions ? shuffle(sourcePrompts) : sourcePrompts);
  }, [sourcePrompts, shuffleQuestions]);

  useEffect(() => {
    const ids = sourcePrompts.map((item) => item.id);
    const saved = loadGameAnswers(ids)?.whoIsWho;
    if (!saved) return;
    const answeredCount = ids.filter((id) => saved[id] !== undefined).length;
    if (answeredCount === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({
      answers: saved,
      index: answeredCount >= ids.length ? Math.max(0, ids.length - 1) : answeredCount,
      finished: answeredCount >= ids.length,
    });
  }, [sourcePrompts]);

  const choiceLabel = (choice: WhoChoice): string => {
    if (choice === "first") return couple.first;
    if (choice === "second") return couple.second;
    return t("both");
  };

  const handleCopy = async () => {
    const text = buildWhoSummary(
      {
        heading: t("shareHeading", { first: couple.first, second: couple.second }),
        prompts: promptMap,
        choices: {
          first: couple.first,
          second: couple.second,
          both: t("both"),
        },
      },
      state.answers,
      promptIds,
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
    clearWhoAnswers(promptIds);
    setState(createWhoState());
  };

  const handlePick = (choice: WhoChoice) => {
    if (!current) return;
    setState((prev) => {
      const next = answerWho(prev, current.id, choice, total);
      saveWhoAnswers(next.answers, promptIds);
      return next;
    });
  };

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted sm:text-sm">{t("lead")}</p>
      <div className="flex shrink-0 items-center gap-3">
        {!state.finished ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {t("progress", { current: safeIndex + 1, total })}
          </span>
        ) : null}
        {!state.finished && safeIndex > 0 ? (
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
  );

  if (!current) return null;

  if (state.finished) {
    const counts = countWhoChoices(state.answers, promptIds);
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
            <p className="mt-1 text-[11px] font-medium text-cobalt">{t("savedHint")}</p>
          </div>

          <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
            <div className="flex h-[4px] w-full overflow-hidden rounded-full bg-line">
              <span className="h-full bg-cobalt transition-all" style={{ width: pct(counts.first) }} />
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
            {deck.map((item) => {
              const pick = state.answers[item.id];
              if (!pick) return null;
              return (
                <div key={item.id} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-xs text-zinc sm:text-sm">{item.prompt}</dt>
                  <dd className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ndop">
                    {choiceLabel(pick)}
                  </dd>
                </div>
              );
            })}
          </dl>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <SceneLink
              href="/rsvp"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-cobalt px-6 text-xs font-semibold text-paper shadow-[0_8px_20px_-6px_rgba(15,61,58,0.45)] transition-colors hover:bg-ink"
            >
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-paper/90" />
              <span>{t("saveToRsvp")}</span>
              <span aria-hidden>→</span>
            </SceneLink>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-ink px-5 text-xs font-medium text-paper transition-colors hover:bg-cobalt"
            >
              {copied ? t("copied") : t("copy")}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-paper px-5 text-xs font-medium text-ink ring-1 ring-ink/12 transition-colors hover:bg-ecru"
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
      <div key={current.id} className="flex min-h-[220px] flex-col items-center justify-center gap-6 text-center animate-rise">
        <h3 className="title-display mx-auto max-w-xl text-2xl text-ndop sm:text-3xl">
          {current.prompt}
        </h3>

        <div className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2">
          {choiceOrder.map((choice) => {
            const selected = currentAnswer === choice;
            return (
              <button
                key={choice}
                type="button"
                onClick={() => handlePick(choice)}
                aria-pressed={selected}
                className={cn(
                  "flex min-h-12 cursor-pointer items-center justify-center rounded-full border px-2 text-xs font-medium transition-colors sm:px-4 sm:text-sm",
                  selected
                    ? "border-cobalt bg-cobalt text-paper"
                    : "border-line bg-paper text-ink hover:border-cobalt hover:bg-ndop-soft/35",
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
