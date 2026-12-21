"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { weddingDays } from "@/config/wedding";
import {
  countSavedWhoAnswers,
  hasGameAnswers,
  type SavedGameAnswers,
} from "@/features/games/domain/game-answers";
import { GAME_ANSWERS_EVENT, loadGameAnswers } from "@/features/games/infrastructure/local-game-storage";
import { whoPromptIds } from "@/features/games/who-is-who/domain/who-is-who";
import { Button } from "@/shared/ui/button";
import { CheckField } from "@/shared/ui/form/check-field";
import { TextAreaField } from "@/shared/ui/form/text-area-field";
import { TextField } from "@/shared/ui/form/text-field";
import { submitRsvpAction, type RsvpFormState } from "../actions/submit-rsvp-action";
import type { RsvpFieldErrors } from "../domain/rsvp";
import { RsvpSuccess } from "./rsvp-success";

const initialState: RsvpFormState = { status: "idle" };

export function RsvpForm({ onClose }: { readonly onClose?: () => void } = {}) {
  const t = useTranslations("rsvp");
  const tDays = useTranslations("admin.days");
  const locale = useLocale();
  const idPrefix = useId();
  const [state, formAction, pending] = useActionState(submitRsvpAction, initialState);
  const [gameAnswers, setGameAnswers] = useState<SavedGameAnswers | null>(null);
  const [attachGames, setAttachGames] = useState(true);

  useEffect(() => {
    const sync = () => setGameAnswers(loadGameAnswers());
    sync();
    window.addEventListener(GAME_ANSWERS_EVENT, sync);
    return () => window.removeEventListener(GAME_ANSWERS_EVENT, sync);
  }, []);

  if (state.status === "success") return <RsvpSuccess summary={state.summary} onClose={onClose} />;

  const invalid = state.status === "invalid" ? state : null;
  const errors: RsvpFieldErrors = invalid?.fieldErrors ?? {};
  const value = (field: string) => invalid?.values.text[field];
  const errorFor = (field: keyof RsvpFieldErrors) => {
    const code = errors[field];
    return code ? t(`errors.${code}`) : undefined;
  };

  return (
    <form key={invalid?.attempt ?? 0} action={formAction} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <div className="grid gap-6 sm:grid-cols-2">
        <TextField name="firstName" defaultValue={value("firstName")} label={t("fields.firstName")} autoComplete="given-name" required error={errorFor("firstName")} />
        <TextField name="lastName" defaultValue={value("lastName")} label={t("fields.lastName")} autoComplete="family-name" required error={errorFor("lastName")} />
        <TextField name="phone" defaultValue={value("phone")} type="tel" inputMode="tel" label={t("fields.phone")} autoComplete="tel" required error={errorFor("phone")} />
        <TextField name="email" defaultValue={value("email")} type="email" inputMode="email" label={t("fields.email")} autoComplete="email" error={errorFor("email")} />
      </div>

      <fieldset className="flex flex-col gap-2 border-t border-line pt-5">
        <legend className="pb-1 text-xs font-semibold text-ink">{t("fields.days")}</legend>
        <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3 sm:gap-x-8">
          {weddingDays.map((day) => (
            <CheckField
              key={day.id}
              id={`${idPrefix}-day-${day.id}`}
              name="days"
              value={day.id}
              defaultChecked={invalid?.values.days.includes(String(day.id))}
              label={tDays(day.code)}
            />
          ))}
        </div>
        {errorFor("days") ? <p className="text-sm text-terre">{errorFor("days")}</p> : null}
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <TextField
          name="partySize"
          type="number"
          inputMode="numeric"
          min={1}
          max={10}
          defaultValue={value("partySize") ?? 1}
          label={t("fields.partySize")}
          error={errorFor("partySize")}
        />
        <TextField name="dietary" defaultValue={value("dietary")} label={t("fields.dietary")} />
      </div>

      <CheckField
        id={`${idPrefix}-needsVisaLetter`}
        name="needsVisaLetter"
        defaultChecked={invalid?.values.needsVisaLetter}
        label={t("fields.visaLetter")}
      />
      <TextAreaField name="message" defaultValue={value("message")} label={t("fields.message")} />

      {hasGameAnswers(gameAnswers) ? (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          {attachGames ? (
            <input type="hidden" name="gameAnswers" value={JSON.stringify(gameAnswers)} />
          ) : null}
          <CheckField
            id={`${idPrefix}-includeGames`}
            checked={attachGames}
            onChange={(event) => setAttachGames(event.target.checked)}
            label={t("fields.includeGames")}
          />
          <div className="flex flex-wrap items-center gap-2 pl-8">
            {gameAnswers?.quiz ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ecru px-3 py-1 text-[11px] font-medium text-ink">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                {t("gamesSummary.quiz", {
                  score: gameAnswers.quiz.score,
                  total: gameAnswers.quiz.total,
                })}
              </span>
            ) : null}
            {countSavedWhoAnswers(gameAnswers) > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ecru px-3 py-1 text-[11px] font-medium text-ink">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-gold" />
                {t("gamesSummary.whoIsWho", {
                  count: countSavedWhoAnswers(gameAnswers),
                  total: whoPromptIds.length,
                })}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}

      {state.status === "error" ? (
        <p role="alert" className="text-terre">
          {t(`errors.${state.reason}`)}
        </p>
      ) : null}

      <Button type="submit" variant="ink" disabled={pending} className="min-h-11 w-full">
        {pending ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
