import { fail, ok, type Result } from "@/shared/lib/result";
import { toIssueError, type IssueError, type IssuedInvitation } from "../domain/invitation";
import type { InvitationIssuer } from "../ports/invitation-repository";

/**
 * Cas d'usage : émettre (ou réémettre) l'invitation d'un invité validé pour un jour.
 * Les règles (invité validé, présent ce jour-là, place attribuée) sont garanties en base.
 */
export const issueInvitation =
  (issuer: InvitationIssuer) =>
  async (guestId: string, dayId: number): Promise<Result<IssuedInvitation, IssueError>> => {
    try {
      return ok(await issuer.issue(guestId, dayId));
    } catch (error) {
      return fail(toIssueError(error instanceof Error ? error.message : ""));
    }
  };
