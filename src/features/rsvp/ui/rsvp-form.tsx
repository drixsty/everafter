"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { weddingDays } from "@/config/wedding";
import { Button } from "@/shared/ui/button";
import { CheckField } from "@/shared/ui/form/check-field";
import { TextField } from "@/shared/ui/form/text-field";
import { submitRsvpAction, type RsvpFormState } from "../actions/submit-rsvp-action";
import type { RsvpFieldErrors } from "../domain/rsvp";
import { RsvpSuccess } from "./rsvp-success";

const initialState: RsvpFormState = { status: "idle" };

export function RsvpForm() {
  const t = useTranslations("rsvp");
  const tDays = useTranslations("admin.days");
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(submitRsvpAction, initialState);

  if (state.status === "success") return <RsvpSuccess />;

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

      <fieldset className="flex flex-col gap-1 border-t border-line pt-5">
        <legend className="label-mono pb-2 text-ink">{t("fields.days")}</legend>
        {weddingDays.map((day) => (
          <CheckField
            key={day.id}
            id={`day-${day.id}`}
            name="days"
            value={day.id}
            defaultChecked={invalid?.values.days.includes(String(day.id))}
            label={tDays(day.code)}
          />
        ))}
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
        id="needsVisaLetter"
        name="needsVisaLetter"
        defaultChecked={invalid?.values.needsVisaLetter}
        label={t("fields.visaLetter")}
      />
      <TextField name="message" defaultValue={value("message")} label={t("fields.message")} />

      {state.status === "error" ? (
        <p role="alert" className="text-terre">
          {t(`errors.${state.reason}`)}
        </p>
      ) : null}

      <Button type="submit" variant="ndop" disabled={pending} className="min-h-12 w-full sm:w-auto sm:self-start">
        {pending ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
