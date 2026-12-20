import "server-only";
import type { ServerSupabase } from "@/shared/supabase/server";
import type { StaffDirectory } from "../ports/staff-directory";

export const createSupabaseStaffDirectory = (supabase: ServerSupabase): StaffDirectory => ({
  async currentRole() {
    const { data: claims } = await supabase.auth.getClaims();
    if (!claims?.claims) return null;
    const { data, error } = await supabase.rpc("staff_role");
    return error ? null : (data ?? null);
  },
});
