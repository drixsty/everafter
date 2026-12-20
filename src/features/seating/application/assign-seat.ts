import { fail, ok, type Result } from "@/shared/lib/result";
import { planAssignment, type SeatingError } from "../domain/seating";
import type { SeatingRepository } from "../ports/seating-repository";

export interface AssignSeatRequest {
  readonly guestId: string;
  readonly dayId: number;
  readonly tableId: string;
  readonly seatNumber?: number;
}

/** Cas d'usage : vérifier la règle métier, puis enregistrer la place. */
export const assignSeat =
  (repository: SeatingRepository) =>
  async (request: AssignSeatRequest): Promise<Result<null, SeatingError | "server">> => {
    const [tables, assignments] = await Promise.all([
      repository.tables(request.dayId),
      repository.assignments(request.dayId),
    ]);
    const plan = planAssignment(request, tables, assignments);
    if (!plan.ok) return plan;

    try {
      await repository.saveAssignment(plan.value);
      return ok(null);
    } catch {
      return fail("server");
    }
  };
