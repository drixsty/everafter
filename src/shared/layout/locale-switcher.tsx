"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/shared/lib/cn";

interface LocaleSwitcherProps {
  readonly tone?: "ink" | "snow";
}

export function LocaleSwitcher({ tone = "ink" }: LocaleSwitcherProps) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.12em]">
      {routing.locales.map((item, index) => (
        <span key={item} className="flex items-center gap-3">
          {index > 0 ? <span className={tone === "snow" ? "text-snow/30" : "text-line"}>/</span> : null}
          <Link
            href={pathname}
            locale={item}
            aria-current={item === locale ? "true" : undefined}
            className={cn(
              item === locale ? "underline underline-offset-4" : "opacity-60 hover:opacity-100",
              tone === "snow" ? "text-snow" : "text-ink",
            )}
          >
            {item}
          </Link>
        </span>
      ))}
    </nav>
  );
}
