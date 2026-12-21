import { describe, expect, it } from "vitest";
import { fullName, isReviewDecision, summarize, type Guest } from "./guest";

const makeGuest = (overrides: Partial<Guest>): Guest => ({
  id: "g1",
  firstName: "Awa",
  lastName: "Ndi",
  phone: "+237699000000",
  email: null,
  partySize: 1,
  needsVisaLetter: false,
  dietary: null,
  message: null,
  gameAnswers: null,
  status: "pending",
  days: [1],
  createdAt: "2026-12-20T00:00:00Z",
  ...overrides,
});

describe("guest domain", () => {
  it("formate le nom complet et valide les décisions", () => {
    expect(fullName({ firstName: "Peter", lastName: "Mbappe" })).toBe("Peter Mbappe");
    expect(isReviewDecision("approved")).toBe(true);
    expect(isReviewDecision("declined")).toBe(true);
    expect(isReviewDecision("pending")).toBe(false);
    expect(isReviewDecision(null)).toBe(false);
  });

  it("résume les réponses et le nombre de personnes par statut", () => {
    const stats = summarize([
      makeGuest({ id: "1", status: "pending", partySize: 2 }),
      makeGuest({ id: "2", status: "pending", partySize: 1 }),
      makeGuest({ id: "3", status: "approved", partySize: 4 }),
      makeGuest({ id: "4", status: "declined", partySize: 2 }),
    ]);

    expect(stats).toEqual({
      pending: { replies: 2, people: 3 },
      approved: { replies: 1, people: 4 },
      declined: { replies: 1, people: 2 },
    });
  });
});
