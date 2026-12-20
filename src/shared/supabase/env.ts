/**
 * Configuration Supabase. Le site public fonctionne sans Supabase (jeux, contenus) ;
 * RSVP, administration et scan affichent un message tant qu'elle manque.
 */
export interface SupabaseEnv {
  readonly url: string;
  readonly publishableKey: string;
}

export const readSupabaseEnv = (): SupabaseEnv | null => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && publishableKey ? { url, publishableKey } : null;
};

export const isSupabaseConfigured = (): boolean => readSupabaseEnv() !== null;

export const requireSupabaseEnv = (): SupabaseEnv => {
  const env = readSupabaseEnv();
  if (!env) throw new Error("Supabase n'est pas configuré (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).");
  return env;
};
