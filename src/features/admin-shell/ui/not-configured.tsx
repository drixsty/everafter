import { getTranslations } from "next-intl/server";
import { cn } from "@/shared/lib/cn";

interface NotConfiguredProps {
  readonly tone?: "light" | "dark";
}

export async function NotConfigured({ tone = "light" }: NotConfiguredProps) {
  const t = await getTranslations("admin");
  const isDark = tone === "dark";

  return (
    <p
      role="status"
      className={cn(
        "flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs leading-snug ring-1",
        isDark
          ? "bg-gold/12 text-champagne/95 ring-gold/30"
          : "bg-champagne/70 text-bronze ring-gold/25",
      )}
    >
      <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
      <span>{t("notConfigured")}</span>
    </p>
  );
}
