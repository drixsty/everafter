import type { StaffRole } from "@/shared/supabase/database.types";

export type Area = "admin" | "scan";

/** Qui peut entrer où. L'admin a aussi accès au scan. */
const allowed: Record<Area, readonly StaffRole[]> = {
  admin: ["admin"],
  scan: ["admin", "security"],
};

export const canAccess = (role: StaffRole | null, area: Area): boolean =>
  role !== null && allowed[area].includes(role);
