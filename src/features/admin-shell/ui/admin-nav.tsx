import { getTranslations } from "next-intl/server";
import { couple } from "@/config/wedding";
import { signOutAction } from "@/features/staff/actions/sign-out-action";
import { Link } from "@/i18n/navigation";
import { AdminNavLinks } from "./admin-nav-links";

/** Barre de navigation backstage : patte Lonside Studio (obsidienne, Antonio, mono) + ergonomie pilule moderne. */
export async function AdminNav() {
  const t = await getTranslations("admin");

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-midnight/95 text-paper backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <Link href="/admin" className="group flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-cobalt transition-transform duration-300 group-hover:scale-125" aria-hidden />
            <span className="signature text-base tracking-[0.06em] text-paper sm:text-lg">
              Lonside Studio
            </span>
          </Link>
          <span aria-hidden className="h-4 w-px bg-white/15" />
          <span className="inline-flex items-center gap-2 rounded-full bg-white/8 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/75">
            <span>{couple.initials}</span>
            <span className="hidden opacity-60 sm:inline">· {t("title")}</span>
          </span>
        </div>

        <div className="flex w-full items-center justify-between gap-3 lg:w-auto lg:justify-end">
          <AdminNavLinks />
          <form action={signOutAction} className="shrink-0">
            <button
              type="submit"
              className="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-xs font-medium text-paper/75 ring-1 ring-white/15 transition-colors hover:bg-white/10 hover:text-paper"
            >
              {t("logout")}
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
