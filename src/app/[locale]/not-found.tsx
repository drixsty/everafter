import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/shared/ui/button";
import { Ligne } from "@/shared/ui/ligne";
import { MonoLabel } from "@/shared/ui/mono-label";

export default function NotFound() {
  const t = useTranslations("errors");
  return (
    <main className="flex flex-1 flex-col justify-center gap-6 bg-ink px-[8vw] py-24 text-snow">
      <MonoLabel className="text-[#a1a1aa]">404 · Everafter</MonoLabel>
      <h1 className="title-display text-8xl">{t("notFoundTitle")}</h1>
      <Ligne tone="snow" />
      <p className="max-w-md text-[#d4d4d8]">{t("notFoundBody")}</p>
      <Link href="/" className={buttonClasses("ghost", "self-start border-snow text-snow")}>
        {t("home")}
      </Link>
    </main>
  );
}
