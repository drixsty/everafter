import type { Guest, ReviewDecision } from "../domain/guest";

export interface GuestDirectory {
  list(): Promise<readonly Guest[]>;
  review(guestId: string, decision: ReviewDecision): Promise<void>;
}
