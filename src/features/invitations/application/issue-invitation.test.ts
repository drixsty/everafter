import { describe, expect, it, vi } from "vitest";
import type { InvitationIssuer } from "../ports/invitation-repository";
import { issueInvitation } from "./issue-invitation";

const makeIssuer = (issue: InvitationIssuer["issue"]): InvitationIssuer => ({
  issue,
  revoke: vi.fn().mockResolvedValue(undefined),
});

describe("issueInvitation", () => {
  it("retourne l'invitation émise en cas de succès", async () => {
    const issue = vi.fn().mockResolvedValue({ id: "inv-1", token: "tok_abc123" });
    const result = await issueInvitation(makeIssuer(issue))("g1", 3);
    expect(result).toEqual({ ok: true, value: { id: "inv-1", token: "tok_abc123" } });
  });

  it("mappe les erreurs métier SQL", async () => {
    expect(await issueInvitation(makeIssuer(vi.fn().mockRejectedValue(new Error("guest_not_approved"))))("g1", 3))
      .toEqual({ ok: false, error: "guest_not_approved" });
    expect(await issueInvitation(makeIssuer(vi.fn().mockRejectedValue(new Error("seat_required"))))("g1", 3))
      .toEqual({ ok: false, error: "seat_required" });
    expect(await issueInvitation(makeIssuer(vi.fn().mockRejectedValue(new Error("unexpected"))))("g1", 3))
      .toEqual({ ok: false, error: "server" });
  });
});
