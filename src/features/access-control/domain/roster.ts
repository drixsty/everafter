import { unknownResult, type ScanResult } from "./scan";

/** Une ligne de la liste du jour, chargée sur le téléphone de l'agent. */
export interface RosterEntry {
  readonly tokenHash: string;
  readonly guestName: string;
  readonly partySize: number;
  readonly tableLabel: string | null;
  readonly seatNumber: number | null;
  readonly redeemed: boolean;
  readonly revoked: boolean;
}

export interface OfflineCheck {
  readonly result: ScanResult;
  readonly roster: readonly RosterEntry[];
}

/** Vérification hors ligne : même règles que la base, appliquées à la liste locale. */
export const verifyOffline = (roster: readonly RosterEntry[], tokenHash: string): OfflineCheck => {
  const entry = roster.find((item) => item.tokenHash === tokenHash);
  if (!entry) return { result: unknownResult(true), roster };

  const kind = entry.revoked ? "revoked" : entry.redeemed ? "duplicate" : "ok";
  const result: ScanResult = {
    kind,
    guestName: entry.guestName,
    partySize: entry.partySize,
    tableLabel: entry.tableLabel,
    seatNumber: entry.seatNumber,
    offline: true,
  };
  const updated = kind === "ok" ? roster.map((item) => (item === entry ? { ...item, redeemed: true } : item)) : roster;
  return { result, roster: updated };
};
