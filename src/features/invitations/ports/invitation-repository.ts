import type { IssuedInvitation, InvitationSummary, InvitationView } from "../domain/invitation";

export interface InvitationIssuer {
  issue(guestId: string, dayId: number): Promise<IssuedInvitation>;
  revoke(invitationId: string): Promise<void>;
}

export interface InvitationCatalog {
  listActive(dayId: number): Promise<readonly InvitationSummary[]>;
}

export interface InvitationLookup {
  findByToken(token: string): Promise<InvitationView | null>;
}
