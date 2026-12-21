import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { refreshSupabaseSession } from "@/shared/supabase/refresh-session";

const handleI18n = createIntlMiddleware(routing);

function protectedAreaOf(pathname: string): { localePrefix: string; area: "admin" | "scan" } | null {
  const localeMatch = pathname.match(/^\/(fr|en)(?=\/|$)/);
  const localePrefix = localeMatch ? `/${localeMatch[1]}` : "";
  const rest = localeMatch ? pathname.slice(localeMatch[0].length) || "/" : pathname;

  const isAdmin =
    (rest === "/admin" || rest.startsWith("/admin/")) &&
    rest !== "/admin/login" &&
    !rest.startsWith("/admin/login/");
  if (isAdmin) return { localePrefix, area: "admin" };

  if (rest === "/scan" || rest.startsWith("/scan/")) return { localePrefix, area: "scan" };
  return null;
}

/** Proxy (ex-middleware) : routage des langues, rafraîchissement de session, redirection vers /admin/login. */
export async function proxy(request: NextRequest) {
  const i18nResponse = handleI18n(request);
  const { response, authenticated } = await refreshSupabaseSession(request, i18nResponse);

  const target = protectedAreaOf(request.nextUrl.pathname);
  if (target && !authenticated) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = `${target.localePrefix}/admin/login`;
    loginUrl.search = `?next=${target.area}`;

    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
