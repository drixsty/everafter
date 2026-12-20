import "server-only";
import type { ServerSupabase } from "@/shared/supabase/server";
import type { SeatingRepository } from "../ports/seating-repository";

export const createSupabaseSeatingRepository = (supabase: ServerSupabase): SeatingRepository => ({
  async tables(dayId) {
    const { data, error } = await supabase.from("venue_tables").select("*").eq("day_id", dayId).order("label");
    if (error) throw new Error(error.message);
    return data.map((row) => ({ id: row.id, dayId: row.day_id, label: row.label, capacity: row.capacity }));
  },

  async assignments(dayId) {
    const { data, error } = await supabase.from("seat_assignments").select("*").eq("day_id", dayId);
    if (error) throw new Error(error.message);
    return data.map((row) => ({
      guestId: row.guest_id,
      dayId: row.day_id,
      tableId: row.table_id,
      seatNumber: row.seat_number,
    }));
  },

  async createTable(table) {
    const { error } = await supabase
      .from("venue_tables")
      .insert({ day_id: table.dayId, label: table.label, capacity: table.capacity });
    if (error) throw new Error(error.message);
  },

  async saveAssignment(assignment) {
    const { error } = await supabase.from("seat_assignments").upsert(
      {
        guest_id: assignment.guestId,
        day_id: assignment.dayId,
        table_id: assignment.tableId,
        seat_number: assignment.seatNumber,
      },
      { onConflict: "guest_id,day_id" },
    );
    if (error) throw new Error(error.message);
  },
});
