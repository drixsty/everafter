import type { SeatAssignment, VenueTable } from "../domain/seating";

export interface SeatingReader {
  tables(dayId: number): Promise<readonly VenueTable[]>;
  assignments(dayId: number): Promise<readonly SeatAssignment[]>;
}

export interface SeatingWriter {
  createTable(table: Omit<VenueTable, "id">): Promise<void>;
  saveAssignment(assignment: SeatAssignment): Promise<void>;
}

export type SeatingRepository = SeatingReader & SeatingWriter;
