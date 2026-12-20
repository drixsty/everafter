import { redirect } from "@/i18n/navigation";
import { initLocale } from "@/i18n/init-page";

/** Ancienne route /traditions redirigée proprement vers l'onglet Traditions d'Infos. */
export default async function TraditionsRedirectPage() {
  const locale = await initLocale();
  redirect({ href: "/infos#traditions", locale });
}
