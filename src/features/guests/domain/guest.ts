import type { SavedGameAnswers } from "@/features/games/domain/game-answers";
import type { GuestStatus } from "@/shared/supabase/database.types";

export interface Guest {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly phone: string;
  readonly email: string | null;
  readonly partySize: number;
  readonly needsVisaLetter: boolean;
  readonly dietary: string | null;
  readonly message: string | null;
  readonly gameAnswers: SavedGameAnswers | null;
  readonly status: GuestStatus;
  readonly days: readonly number[];
  readonly createdAt: string;
}

export type ReviewDecision = Extract<GuestStatus, "approved" | "declined">;

export const isReviewDecision = (value: unknown): value is ReviewDecision =>
  value === "approved" || value === "declined";

export const fullName = (guest: Pick<Guest, "firstName" | "lastName">): string =>
  `${guest.firstName} ${guest.lastName}`;

export interface GuestStats {
  readonly pending: { readonly replies: number; readonly people: number };
  readonly approved: { readonly replies: number; readonly people: number };
  readonly declined: { readonly replies: number; readonly people: number };
}

/** Compte les réponses et les personnes par statut. */
export const summarize = (guests: readonly Guest[]): GuestStats => {
  const count = (status: GuestStatus) => {
    const subset = guests.filter((guest) => guest.status === status);
    return { replies: subset.length, people: subset.reduce((sum, guest) => sum + guest.partySize, 0) };
  };
  return { pending: count("pending"), approved: count("approved"), declined: count("declined") };
};
