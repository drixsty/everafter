import { redirect } from "@/i18n/navigation";
import { initLocale } from "@/i18n/init-page";

/** Ancienne route /voyage redirigée proprement vers l'onglet Voyage d'Infos. */
export default async function VoyageRedirectPage() {
  const locale = await initLocale();
  redirect({ href: "/infos#voyage", locale });
}
