"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAccess } from "@/features/staff/application/require-access";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { assignSeat } from "../application/assign-seat";
import { createSupabaseSeatingRepository } from "../infrastructure/supabase-seating-repository";

export type SeatingFormState = { readonly error: string | null };

const tableSchema = z.object({
  dayId: z.coerce.number().int().min(1).max(3),
  label: z.string().trim().min(1).max(40),
  capacity: z.coerce.number().int().min(1).max(30),
});

const assignSchema = z.object({
  dayId: z.coerce.number().int().min(1).max(3),
  guestId: z.uuid(),
  tableId: z.uuid(),
  seatNumber: z.union([z.literal(""), z.coerce.number().int().min(1)]).optional(),
});

const repository = async () => createSupabaseSeatingRepository(await createSupabaseServerClient());

export async function createTableAction(_previous: SeatingFormState, form: FormData): Promise<SeatingFormState> {
  await requireAccess("admin");
  const parsed = tableSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "invalid" };
  try {
    await (await repository()).createTable(parsed.data);
  } catch {
    return { error: "server" };
  }
  revalidatePath("/[locale]/admin/places", "page");
  return { error: null };
}

export async function assignSeatAction(_previous: SeatingFormState, form: FormData): Promise<SeatingFormState> {
  await requireAccess("admin");
  const parsed = assignSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "invalid" };
  const { seatNumber, ...rest } = parsed.data;
  const result = await assignSeat(await repository())({
    ...rest,
    seatNumber: typeof seatNumber === "number" ? seatNumber : undefined,
  });
  if (!result.ok) return { error: result.error };
  revalidatePath("/[locale]/admin/places", "page");
  return { error: null };
}
