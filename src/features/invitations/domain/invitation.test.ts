import { describe, expect, it } from "vitest";
import { invitationPath, toIssueError } from "./invitation";

describe("invitation domain", () => {
  it("construit le chemin public de l'invitation", () => {
    expect(invitationPath("tok_123")).toBe("/invitation/tok_123");
  });

  it("mappe tous les codes d'erreur métier SQL", () => {
    expect(toIssueError("ERROR: seat_required")).toBe("seat_required");
    expect(toIssueError("ERROR: guest_not_approved")).toBe("guest_not_approved");
    expect(toIssueError("ERROR: guest_not_attending")).toBe("guest_not_attending");
    expect(toIssueError("network failure")).toBe("server");
  });
});
