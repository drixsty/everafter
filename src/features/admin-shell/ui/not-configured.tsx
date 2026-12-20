import { getTranslations } from "next-intl/server";

export async function NotConfigured() {
  const t = await getTranslations("admin");
  return <p className="bg-snow p-6 text-zinc">{t("notConfigured")}</p>;
}
