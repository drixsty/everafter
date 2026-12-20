import createIntlMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { refreshSupabaseSession } from "@/shared/supabase/refresh-session";

const handleI18n = createIntlMiddleware(routing);

/** Proxy (ex-middleware) : routage des langues, puis rafraîchissement de session. */
export async function proxy(request: NextRequest) {
  const response = handleI18n(request);
  return refreshSupabaseSession(request, response);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
