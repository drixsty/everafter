import { getTranslations } from "next-intl/server";
import { signOutAction } from "@/features/staff/actions/sign-out-action";
import { Link } from "@/i18n/navigation";
import { MonoLabel } from "@/shared/ui/mono-label";

const links = [
  { key: "dashboard", href: "/admin" },
  { key: "rsvp", href: "/admin/reponses" },
  { key: "seating", href: "/admin/places" },
  { key: "invitations", href: "/admin/invitations" },
  { key: "album", href: "/admin/album" },
  { key: "scan", href: "/scan" },
] as const;

export async function AdminNav() {
  const t = await getTranslations("admin");
  return (
    <header className="bg-ink text-snow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-[6vw] py-4">
        <div className="flex items-baseline gap-4">
          <span className="font-display text-xl font-bold uppercase">Everafter</span>
          <MonoLabel className="text-[#a1a1aa]">{t("title")}</MonoLabel>
        </div>
        <nav className="flex flex-wrap items-center gap-5">
          {links.map((link) => (
            <Link key={link.key} href={link.href} className="label-mono text-snow hover:text-ndop-soft">
              {t(`nav.${link.key}`)}
            </Link>
          ))}
          <form action={signOutAction}>
            <button className="label-mono text-[#a1a1aa] hover:text-snow">{t("logout")}</button>
          </form>
        </nav>
      </div>
    </header>
  );
}
