import type { RosterEntry } from "../domain/roster";
import type { ScanResult } from "../domain/scan";

/** Vérification en ligne, autoritaire (la base verrouille l'invitation). */
export interface PassVerifier {
  redeem(tokenHash: string, dayId: number, scannedAt: string): Promise<ScanResult>;
}

export interface RosterSource {
  fetch(dayId: number): Promise<readonly RosterEntry[]>;
}

export interface PendingScan {
  readonly tokenHash: string;
  readonly dayId: number;
  readonly scannedAt: string;
}

/** Stockage local du téléphone : liste du jour et scans à synchroniser. */
export interface OfflineStore {
  loadRoster(dayId: number): readonly RosterEntry[];
  saveRoster(dayId: number, roster: readonly RosterEntry[]): void;
  enqueue(scan: PendingScan): void;
  pending(): readonly PendingScan[];
  replacePending(scans: readonly PendingScan[]): void;
}
