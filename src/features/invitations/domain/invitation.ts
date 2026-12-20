export interface IssuedInvitation {
  readonly id: string;
  readonly token: string;
}

export interface InvitationSummary {
  readonly id: string;
  readonly guestId: string;
  readonly dayId: number;
  readonly token: string;
  readonly sentAt: string | null;
}

export interface InvitationView {
  readonly guestName: string;
  readonly dayId: number;
  readonly tableLabel: string | null;
  readonly seatNumber: number | null;
  readonly revoked: boolean;
}

export type IssueError = "seat_required" | "guest_not_approved" | "guest_not_attending" | "server";

const knownErrors: readonly IssueError[] = ["seat_required", "guest_not_approved", "guest_not_attending"];

export const toIssueError = (message: string): IssueError =>
  knownErrors.find((code) => message.includes(code)) ?? "server";

/** Chemin public d'une invitation. Le QR code encode cette URL. */
export const invitationPath = (token: string): string => `/invitation/${token}`;
