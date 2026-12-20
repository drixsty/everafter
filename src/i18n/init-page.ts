import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { routing, type Locale } from "./routing";

/**
 * Lit la langue via next/root-params (et non `params`) : ainsi, les layouts
 * n'attendent aucune donnée de requête et les routes dynamiques gardent
 * leur App Shell statique (Cache Components). Puis l'enregistre pour next-intl.
 */
export async function initLocale(): Promise<Locale> {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return locale;
}
