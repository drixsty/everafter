import { fail, ok, type Result } from "@/shared/lib/result";

export interface VenueTable {
  readonly id: string;
  readonly dayId: number;
  readonly label: string;
  readonly capacity: number;
}

export interface SeatAssignment {
  readonly guestId: string;
  readonly dayId: number;
  readonly tableId: string;
  readonly seatNumber: number;
}

export type SeatingError = "full" | "taken" | "unknownTable" | "outOfRange";

export const seatsTaken = (table: VenueTable, assignments: readonly SeatAssignment[]): readonly number[] =>
  assignments.filter((item) => item.tableId === table.id).map((item) => item.seatNumber);

export const nextFreeSeat = (table: VenueTable, assignments: readonly SeatAssignment[]): number | null => {
  const taken = new Set(seatsTaken(table, assignments));
  for (let seat = 1; seat <= table.capacity; seat += 1) if (!taken.has(seat)) return seat;
  return null;
};

/**
 * Règle métier : un invité, une place par jour ; une place, un invité.
 * Sans numéro demandé, on prend la première place libre.
 */
export const planAssignment = (
  request: { readonly guestId: string; readonly tableId: string; readonly seatNumber?: number },
  tables: readonly VenueTable[],
  assignments: readonly SeatAssignment[],
): Result<SeatAssignment, SeatingError> => {
  const table = tables.find((item) => item.id === request.tableId);
  if (!table) return fail("unknownTable");

  const others = assignments.filter((item) => item.guestId !== request.guestId);
  const seat = request.seatNumber ?? nextFreeSeat(table, others);
  if (seat === null) return fail("full");
  if (seat < 1 || seat > table.capacity) return fail("outOfRange");
  if (seatsTaken(table, others).includes(seat)) return fail("taken");

  return ok({ guestId: request.guestId, dayId: table.dayId, tableId: table.id, seatNumber: seat });
};
