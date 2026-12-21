"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/form/text-field";
import { signInAction, type SignInState } from "../actions/sign-in-action";

const initialState: SignInState = { error: null };

export function LoginForm({ next }: { readonly next?: string }) {
  const t = useTranslations("admin.login");
  const tAdmin = useTranslations("admin");
  const [state, formAction, pending] = useActionState(signInAction, initialState);

  const message =
    state.error === "credentials"
      ? t("error")
      : state.error === "forbidden"
        ? t("forbidden")
        : state.error === "unavailable"
          ? tAdmin("notConfigured")
          : null;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <TextField name="email" type="email" label={t("email")} autoComplete="email" required />
      <TextField name="password" type="password" label={t("password")} autoComplete="current-password" required />
      {message ? (
        <p role="alert" className="rounded-2xl bg-terre/8 px-3.5 py-2 text-xs font-medium text-terre">
          {message}
        </p>
      ) : null}
      <Button type="submit" variant="ndop" disabled={pending} className="mt-1 min-h-11 w-full">
        {t("submit")}
      </Button>
    </form>
  );
}
