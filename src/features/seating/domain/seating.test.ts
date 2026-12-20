import { describe, expect, it } from "vitest";
import { nextFreeSeat, planAssignment, type SeatAssignment, type VenueTable } from "./seating";

const table: VenueTable = { id: "t1", dayId: 3, label: "Dschang", capacity: 2 };
const seated: SeatAssignment[] = [{ guestId: "g1", dayId: 3, tableId: "t1", seatNumber: 1 }];

describe("plan de table", () => {
  it("prend la première place libre", () => {
    expect(nextFreeSeat(table, seated)).toBe(2);
    const plan = planAssignment({ guestId: "g2", tableId: "t1" }, [table], seated);
    expect(plan).toEqual({ ok: true, value: { guestId: "g2", dayId: 3, tableId: "t1", seatNumber: 2 } });
  });

  it("refuse une place déjà prise", () => {
    expect(planAssignment({ guestId: "g2", tableId: "t1", seatNumber: 1 }, [table], seated)).toEqual({ ok: false, error: "taken" });
  });

  it("refuse une table complète", () => {
    const full = [...seated, { guestId: "g2", dayId: 3, tableId: "t1", seatNumber: 2 }];
    expect(planAssignment({ guestId: "g3", tableId: "t1" }, [table], full)).toEqual({ ok: false, error: "full" });
  });

  it("permet de déplacer un invité déjà placé", () => {
    const plan = planAssignment({ guestId: "g1", tableId: "t1", seatNumber: 2 }, [table], seated);
    expect(plan.ok).toBe(true);
  });

  it("refuse une place hors de la table", () => {
    expect(planAssignment({ guestId: "g2", tableId: "t1", seatNumber: 9 }, [table], seated)).toEqual({ ok: false, error: "outOfRange" });
  });
});
