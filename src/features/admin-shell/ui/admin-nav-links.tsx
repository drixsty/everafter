"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";

const links = [
  { key: "dashboard", href: "/admin" },
  { key: "rsvp", href: "/admin/reponses" },
  { key: "seating", href: "/admin/places" },
  { key: "invitations", href: "/admin/invitations" },
  { key: "album", href: "/admin/album" },
  { key: "scan", href: "/scan" },
] as const;

export function AdminNavLinks() {
  const t = useTranslations("admin.nav");
  const pathname = usePathname();

  return (
    <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-full bg-white/6 p-1 ring-1 ring-white/10">
      {links.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.key}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-medium transition-colors duration-200",
              active
                ? "bg-paper text-ink shadow-sm"
                : "text-paper/70 hover:bg-white/8 hover:text-paper",
            )}
          >
            {active ? <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" /> : null}
            <span>{t(link.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
