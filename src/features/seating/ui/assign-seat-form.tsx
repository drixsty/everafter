"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/shared/ui/button";
import { assignSeatAction, type SeatingFormState } from "../actions/seating-actions";
import type { VenueTable } from "../domain/seating";

interface AssignSeatFormProps {
  readonly dayId: number;
  readonly tables: readonly VenueTable[];
  readonly guests: readonly { readonly id: string; readonly name: string }[];
}

const initialState: SeatingFormState = { error: null };
const fieldClasses =
  "min-h-11 rounded-2xl border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors hover:border-ink/25 focus:border-cobalt focus:ring-2 focus:ring-cobalt/12";

export function AssignSeatForm({ dayId, tables, guests }: AssignSeatFormProps) {
  const t = useTranslations("admin.seating");
  const [state, formAction, pending] = useActionState(assignSeatAction, initialState);
  const message = state.error === "full" ? t("full") : state.error === "taken" ? t("taken") : state.error;

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-[1fr_1fr_110px_auto] sm:items-end">
      <input type="hidden" name="dayId" value={dayId} />
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-ink">{t("guest")}</span>
        <select name="guestId" required className={fieldClasses}>
          {guests.map((guest) => (
            <option key={guest.id} value={guest.id}>
              {guest.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-ink">{t("table")}</span>
        <select name="tableId" required className={fieldClasses}>
          {tables.map((table) => (
            <option key={table.id} value={table.id}>
              {table.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-ink">{t("seat")}</span>
        <input name="seatNumber" type="number" min={1} className={fieldClasses} />
      </label>
      <Button type="submit" variant="ndop" disabled={pending || guests.length === 0 || tables.length === 0} className="min-h-11">
        {t("assign")}
      </Button>
      {message ? <p className="text-xs font-medium text-terre sm:col-span-4">{message}</p> : null}
    </form>
  );
}
