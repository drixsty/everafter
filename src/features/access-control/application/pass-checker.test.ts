import { describe, expect, it } from "vitest";
import { sha256Hex } from "@/shared/lib/sha256";
import type { RosterEntry } from "../domain/roster";
import { extractToken } from "../domain/scan";
import type { OfflineStore, PassVerifier, PendingScan } from "../ports/access-ports";
import { createPassChecker } from "./pass-checker";

const TOKEN = "abcdefghijklmnopqrstuvwxyz012345";

const memoryStore = (roster: RosterEntry[]): OfflineStore => {
  let saved = roster;
  let queue: PendingScan[] = [];
  return {
    loadRoster: () => saved,
    saveRoster: (_day, next) => (saved = [...next]),
    enqueue: (scan) => queue.push(scan),
    pending: () => queue,
    replacePending: (scans) => (queue = [...scans]),
  };
};

const failingVerifier: PassVerifier = {
  redeem: () => Promise.reject(new Error("network")),
};

describe("lecture du QR code", () => {
  it("accepte l'URL d'invitation ou le jeton seul", () => {
    expect(extractToken(`https://site.example/en/invitation/${TOKEN}`)).toBe(TOKEN);
    expect(extractToken(TOKEN)).toBe(TOKEN);
    expect(extractToken("bonjour")).toBeNull();
  });
});

describe("contrôle hors ligne", () => {
  it("accorde l'entrée une fois, puis signale le doublon", async () => {
    const entry: RosterEntry = {
      tokenHash: await sha256Hex(TOKEN),
      guestName: "Awa Démo",
      partySize: 2,
      tableLabel: "Dschang",
      seatNumber: 4,
      redeemed: false,
      revoked: false,
    };
    const store = memoryStore([entry]);
    const checker = createPassChecker({
      verifier: failingVerifier,
      roster: { fetch: async () => [] },
      store,
      isOnline: () => false,
    });

    const first = await checker.check(TOKEN, 3);
    const second = await checker.check(TOKEN, 3);

    expect(first).toMatchObject({ kind: "ok", guestName: "Awa Démo", offline: true });
    expect(second.kind).toBe("duplicate");
    expect(checker.pendingCount()).toBe(2);
  });

  it("bascule sur la liste locale si le réseau échoue", async () => {
    const checker = createPassChecker({
      verifier: failingVerifier,
      roster: { fetch: async () => [] },
      store: memoryStore([]),
      isOnline: () => true,
    });
    expect(await checker.check(TOKEN, 1)).toMatchObject({ kind: "unknown", offline: true });
  });
});
