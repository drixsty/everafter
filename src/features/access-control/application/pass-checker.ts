import { sha256Hex } from "@/shared/lib/sha256";
import { verifyOffline } from "../domain/roster";
import { extractToken, unknownResult, type ScanResult } from "../domain/scan";
import type { OfflineStore, PassVerifier, RosterSource } from "../ports/access-ports";

interface Dependencies {
  readonly verifier: PassVerifier;
  readonly roster: RosterSource;
  readonly store: OfflineStore;
  readonly isOnline: () => boolean;
  readonly now?: () => Date;
}

/**
 * Contrôle d'un QR code : en ligne d'abord (la base fait foi),
 * sinon sur la liste du jour chargée dans le téléphone, et le scan est mis en file.
 */
export const createPassChecker = ({ verifier, roster, store, isOnline, now = () => new Date() }: Dependencies) => {
  const checkOffline = (tokenHash: string, dayId: number, scannedAt: string): ScanResult => {
    const outcome = verifyOffline(store.loadRoster(dayId), tokenHash);
    store.saveRoster(dayId, outcome.roster);
    store.enqueue({ tokenHash, dayId, scannedAt });
    return outcome.result;
  };

  return {
    async check(scanned: string, dayId: number): Promise<ScanResult> {
      const token = extractToken(scanned);
      if (!token) return unknownResult(!isOnline());

      const tokenHash = await sha256Hex(token);
      const scannedAt = now().toISOString();
      if (!isOnline()) return checkOffline(tokenHash, dayId, scannedAt);

      try {
        return await verifier.redeem(tokenHash, dayId, scannedAt);
      } catch {
        return checkOffline(tokenHash, dayId, scannedAt);
      }
    },

    async loadRoster(dayId: number): Promise<number> {
      const entries = await roster.fetch(dayId);
      store.saveRoster(dayId, entries);
      return entries.length;
    },

    /** Rejoue les scans faits hors ligne, avec leur heure d'origine. */
    async syncPending(): Promise<number> {
      const remaining = [];
      for (const scan of store.pending()) {
        try {
          await verifier.redeem(scan.tokenHash, scan.dayId, scan.scannedAt);
        } catch {
          remaining.push(scan);
        }
      }
      store.replacePending(remaining);
      return remaining.length;
    },

    pendingCount: () => store.pending().length,
    rosterSize: (dayId: number) => store.loadRoster(dayId).length,
  };
};

export type PassChecker = ReturnType<typeof createPassChecker>;
