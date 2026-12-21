"use client";

import { useTranslations } from "next-intl";
import { useWedding } from "@/features/wedding/ui/wedding-provider";
import { whoPromptIds } from "@/features/games/who-is-who/domain/who-is-who";
import type { RsvpSummary } from "../actions/submit-rsvp-action";

interface RsvpSuccessProps {
  readonly summary: RsvpSummary;
  readonly onClose?: () => void;
  readonly whoTotal?: number;
}

/** Confirmation visuelle rassurante avec récapitulatif de la demande enregistrée. */
export function RsvpSuccess({ summary, onClose, whoTotal = whoPromptIds.length }: RsvpSuccessProps) {
  const t = useTranslations("rsvp.success");
  const tDays = useTranslations("wedding.days");
  const tGames = useTranslations("rsvp.gamesSummary");
  const tNav = useTranslations("nav");
  const { days: weddingDays } = useWedding();

  const dayLabels = summary.days
    .map((dayId) => weddingDays.find((day) => day.id === dayId))
    .filter((day): day is NonNullable<typeof day> => Boolean(day))
    .map((day) => day.label || tDays(day.code));

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-6 py-8 text-center animate-rise"
    >
      {/* Badge de validation visuel */}
      <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-sage/12 ring-8 ring-sage/6">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-paper shadow-md">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
            <path
              d="M5 12.5 9.5 17 19 7.5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      <div className="flex flex-col items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-sage">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sage" />
          <span>{t("badge")}</span>
        </span>
        <h3 className="title-display text-3xl text-ink sm:text-4xl">
          {t("titleNamed", { name: summary.firstName })}
        </h3>
        <p className="max-w-md text-sm leading-relaxed text-zinc">{t("body")}</p>
      </div>

      {/* Récapitulatif compact de la demande enregistrée */}
      <dl className="grid w-full max-w-md gap-3 rounded-[24px] bg-ecru/70 p-5 text-left text-xs">
        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5">
          <dt className="text-muted">{t("guest")}</dt>
          <dd className="font-semibold text-ink">
            {summary.firstName} {summary.lastName}
          </dd>
        </div>

        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5">
          <dt className="text-muted">{t("partySize")}</dt>
          <dd className="font-semibold text-ink">{t("people", { count: summary.partySize })}</dd>
        </div>

        <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5">
          <dt className="text-muted">{t("phone")}</dt>
          <dd className="font-medium text-ink">{summary.phone}</dd>
        </div>

        <div className="flex flex-col gap-2">
          <dt className="text-muted">{t("days")}</dt>
          <dd className="flex flex-wrap gap-1.5">
            {dayLabels.map((label) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-[11px] font-medium text-ink ring-1 ring-ink/8"
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                {label}
              </span>
            ))}
            {summary.needsVisaLetter ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne px-3 py-1 text-[11px] font-medium text-bronze">
                {t("visa")}
              </span>
            ) : null}
          </dd>
        </div>

        {(summary.hasQuiz && summary.quizScore !== undefined && summary.quizTotal !== undefined) ||
        summary.whoCount > 0 ? (
          <div className="flex flex-wrap gap-1.5 border-t border-line pt-2.5">
            {summary.hasQuiz && summary.quizScore !== undefined && summary.quizTotal !== undefined ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-[11px] font-medium text-ink ring-1 ring-ink/8">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                {tGames("quiz", { score: summary.quizScore, total: summary.quizTotal })}
              </span>
            ) : null}
            {summary.whoCount > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1 text-[11px] font-medium text-ink ring-1 ring-ink/8">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
                {tGames("whoIsWho", { count: summary.whoCount, total: whoTotal })}
              </span>
            ) : null}
          </div>
        ) : null}
      </dl>

      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-full bg-ink px-7 text-xs font-medium text-paper transition-colors hover:bg-cobalt"
        >
          {tNav("close")}
        </button>
      ) : null}
    </div>
  );
}
