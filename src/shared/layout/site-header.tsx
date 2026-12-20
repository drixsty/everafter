import { getTranslations } from "next-intl/server";
import { couple } from "@/config/wedding";
import { ClueCounter } from "@/features/clues/ui/clue-counter";
import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/shared/ui/button";
import { MobileMenu } from "./mobile-menu";
import { navItems } from "./nav-items";

export async function SiteHeader() {
  const t = await getTranslations("nav");

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <a href="#content" className="sr-only focus:not-sr-only">
        {t("skip")}
      </a>
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-[6vw]">
        <Link href="/" className="font-serif text-xl text-ndop">
          {couple.initials}
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <Link key={item.key} href={item.href} className="label-mono text-ink hover:text-muted">
              {t(item.key)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <ClueCounter />
          <Link href="/rsvp" className={buttonClasses("ndop", "hidden min-h-9 px-4 sm:inline-flex")}>
            {t("rsvp")}
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
