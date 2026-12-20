import { fetchRosterAction, redeemPassAction } from "../actions/scan-actions";
import type { PassVerifier, RosterSource } from "../ports/access-ports";

/** Adaptateur client : les ports passent par les Server Actions. */
export const serverActionVerifier: PassVerifier = {
  redeem: (tokenHash, dayId, scannedAt) => redeemPassAction({ tokenHash, dayId, scannedAt }),
};

export const serverActionRoster: RosterSource = {
  fetch: (dayId) => fetchRosterAction(dayId),
};
