import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import type { Database } from "./database.types";
import { readSupabaseEnv } from "./env";

export interface SessionRefreshResult {
  readonly response: NextResponse;
  readonly authenticated: boolean;
}

/**
 * Rafraîchit la session Supabase dans le proxy et recopie les cookies
 * sur la réponse déjà préparée (par next-intl).
 */
export async function refreshSupabaseSession(
  request: NextRequest,
  response: NextResponse,
): Promise<SessionRefreshResult> {
  const env = readSupabaseEnv();
  if (!env) return { response, authenticated: false };

  const supabase = createServerClient<Database>(env.url, env.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  return { response, authenticated: Boolean(data?.claims?.sub) };
}
