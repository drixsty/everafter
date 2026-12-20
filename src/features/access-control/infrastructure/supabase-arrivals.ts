import "server-only";
import type { ServerSupabase } from "@/shared/supabase/server";

/** Nombre d'entrées validées, tous jours confondus. */
export async function countArrivals(supabase: ServerSupabase): Promise<number> {
  const { count, error } = await supabase.from("scans").select("id", { count: "exact", head: true }).eq("outcome", "ok");
  return error ? 0 : (count ?? 0);
}
