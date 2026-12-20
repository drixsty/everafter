import type { StaffRole } from "@/shared/supabase/database.types";

export interface StaffDirectory {
  /** Rôle du compte connecté, ou null s'il n'en a pas. */
  currentRole(): Promise<StaffRole | null>;
}
