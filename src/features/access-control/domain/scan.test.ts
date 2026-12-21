import { describe, expect, it } from "vitest";
import { extractToken, fromOutcome, unknownResult } from "./scan";

describe("scan domain", () => {
  const validToken = "AbCdEfGhIjKlMnOpQrStUvWx";

  it("extrait le jeton depuis une URL complète ou brute", () => {
    expect(extractToken(validToken)).toBe(validToken);
    expect(extractToken(`  https://everafter.app/fr/invitation/${validToken}  `)).toBe(validToken);
    expect(extractToken(`/en/invitation/${validToken}`)).toBe(validToken);
  });

  it("rejette les jetons trop courts, trop longs ou invalides", () => {
    expect(extractToken("short")).toBeNull();
    expect(extractToken("a".repeat(65))).toBeNull();
    expect(extractToken("bad<script>alert(1)</script>")).toBeNull();
    expect(extractToken("")).toBeNull();
  });

  it("mappe les statuts de scan SQL et construit unknownResult", () => {
    expect(fromOutcome("wrong_day")).toBe("wrongDay");
    expect(fromOutcome("ok")).toBe("ok");
    expect(fromOutcome("duplicate")).toBe("duplicate");
    expect(fromOutcome("revoked")).toBe("revoked");
    expect(unknownResult(true)).toEqual({
      kind: "unknown",
      guestName: null,
      partySize: null,
      tableLabel: null,
      seatNumber: null,
      offline: true,
    });
  });
});
