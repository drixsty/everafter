"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/form/text-field";
import { createTableAction, type SeatingFormState } from "../actions/seating-actions";

const initialState: SeatingFormState = { error: null };

export function AddTableForm({ dayId }: { readonly dayId: number }) {
  const t = useTranslations("admin.seating");
  const [state, formAction, pending] = useActionState(createTableAction, initialState);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-[1fr_140px_auto] sm:items-end">
      <input type="hidden" name="dayId" value={dayId} />
      <TextField name="label" label={t("label")} required />
      <TextField name="capacity" type="number" min={1} max={30} defaultValue={8} label={t("capacity")} required />
      <Button type="submit" variant="ndop" disabled={pending} className="min-h-11">
        {t("addTable")}
      </Button>
      {state.error ? <p className="text-xs font-medium text-terre sm:col-span-3">{state.error}</p> : null}
    </form>
  );
}
