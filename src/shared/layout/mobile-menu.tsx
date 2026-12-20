"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { navItems } from "./nav-items";

export function MobileMenu() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
        className="label-mono text-ink"
      >
        {open ? t("close") : t("menu")}
      </button>
      {open ? (
        <nav id="mobile-menu" className="fixed inset-x-0 top-14 z-30 flex flex-col gap-1 bg-ink p-6 animate-rise">
          {navItems.map((item, index) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-baseline gap-4 py-2 text-snow"
            >
              <span className="label-mono text-[#a1a1aa]">{String(index + 1).padStart(2, "0")}</span>
              <span className="title-display text-4xl">{t(item.key)}</span>
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
