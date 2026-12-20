import type { ScanOutcome } from "@/shared/supabase/database.types";

export type ScanKind = "ok" | "duplicate" | "unknown" | "revoked" | "wrongDay";

export interface ScanResult {
  readonly kind: ScanKind;
  readonly guestName: string | null;
  readonly partySize: number | null;
  readonly tableLabel: string | null;
  readonly seatNumber: number | null;
  /** Vérifié sur la liste locale, à synchroniser plus tard. */
  readonly offline: boolean;
}

export const fromOutcome = (outcome: ScanOutcome): ScanKind => (outcome === "wrong_day" ? "wrongDay" : outcome);

const TOKEN = /^[A-Za-z0-9_-]{16,64}$/;

/** Accepte l'URL complète d'une invitation ou le jeton seul. */
export const extractToken = (scanned: string): string | null => {
  const text = scanned.trim();
  const fromUrl = text.match(/\/invitation\/([A-Za-z0-9_-]+)/)?.[1];
  const candidate = fromUrl ?? text;
  return TOKEN.test(candidate) ? candidate : null;
};

export const unknownResult = (offline: boolean): ScanResult => ({
  kind: "unknown",
  guestName: null,
  partySize: null,
  tableLabel: null,
  seatNumber: null,
  offline,
});
