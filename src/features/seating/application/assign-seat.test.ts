import { describe, expect, it, vi } from "vitest";
import type { SeatingRepository } from "../ports/seating-repository";
import { assignSeat } from "./assign-seat";

const makeRepo = (overrides: Partial<SeatingRepository> = {}): SeatingRepository => ({
  tables: vi.fn().mockResolvedValue([{ id: "t1", dayId: 3, label: "Dschang", capacity: 2 }]),
  assignments: vi.fn().mockResolvedValue([{ guestId: "g1", dayId: 3, tableId: "t1", seatNumber: 1 }]),
  createTable: vi.fn(),
  saveAssignment: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

describe("assignSeat", () => {
  it("attribue automatiquement la prochaine place libre", async () => {
    const repo = makeRepo();
    const result = await assignSeat(repo)({ guestId: "g2", dayId: 3, tableId: "t1" });

    expect(result).toEqual({ ok: true, value: null });
    expect(repo.saveAssignment).toHaveBeenCalledWith({
      guestId: "g2",
      dayId: 3,
      tableId: "t1",
      seatNumber: 2,
    });
  });

  it("refuse si la place demandée est déjà prise", async () => {
    const repo = makeRepo();
    const result = await assignSeat(repo)({ guestId: "g2", dayId: 3, tableId: "t1", seatNumber: 1 });

    expect(result).toEqual({ ok: false, error: "taken" });
    expect(repo.saveAssignment).not.toHaveBeenCalled();
  });

  it("renvoie une erreur serveur si la sauvegarde échoue", async () => {
    const repo = makeRepo({ saveAssignment: vi.fn().mockRejectedValue(new Error("boom")) });
    const result = await assignSeat(repo)({ guestId: "g2", dayId: 3, tableId: "t1" });
    expect(result).toEqual({ ok: false, error: "server" });
  });
});
