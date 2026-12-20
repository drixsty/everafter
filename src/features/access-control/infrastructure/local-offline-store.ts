import type { RosterEntry } from "../domain/roster";
import type { OfflineStore, PendingScan } from "../ports/access-ports";

const rosterKey = (dayId: number) => `everafter:roster:${dayId}`;
const PENDING_KEY = "everafter:pending-scans";

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage plein ou indisponible : la vérification en ligne reste possible.
  }
};

export const localOfflineStore: OfflineStore = {
  loadRoster: (dayId) => read<RosterEntry[]>(rosterKey(dayId), []),
  saveRoster: (dayId, roster) => write(rosterKey(dayId), roster),
  enqueue: (scan) => write(PENDING_KEY, [...read<PendingScan[]>(PENDING_KEY, []), scan]),
  pending: () => read<PendingScan[]>(PENDING_KEY, []),
  replacePending: (scans) => write(PENDING_KEY, scans),
};
