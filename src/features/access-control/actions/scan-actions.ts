"use server";

import { z } from "zod";
import { requireAccess } from "@/features/staff/application/require-access";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import type { RosterEntry } from "../domain/roster";
import { fromOutcome, unknownResult, type ScanResult } from "../domain/scan";

const dayId = z.number().int().min(1).max(3);
const redeemInput = z.object({ tokenHash: z.string().regex(/^[a-f0-9]{64}$/), dayId, scannedAt: z.iso.datetime() });

export async function redeemPassAction(input: z.input<typeof redeemInput>): Promise<ScanResult> {
  await requireAccess("scan");
  const parsed = redeemInput.safeParse(input);
  if (!parsed.success) return unknownResult(false);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("redeem_invitation", {
    p_token_hash: parsed.data.tokenHash,
    p_day_id: parsed.data.dayId,
    p_scanned_at: parsed.data.scannedAt,
  });
  if (error) throw new Error(error.message);
  const row = data?.[0];
  if (!row) return unknownResult(false);

  return {
    kind: fromOutcome(row.outcome),
    guestName: row.guest_name,
    partySize: row.party_size,
    tableLabel: row.table_label,
    seatNumber: row.seat_number,
    offline: false,
  };
}

export async function fetchRosterAction(day: number): Promise<readonly RosterEntry[]> {
  await requireAccess("scan");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("day_roster", { p_day_id: dayId.parse(day) });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    tokenHash: row.token_hash,
    guestName: row.guest_name,
    partySize: row.party_size,
    tableLabel: row.table_label,
    seatNumber: row.seat_number,
    redeemed: row.redeemed,
    revoked: row.revoked,
  }));
}
