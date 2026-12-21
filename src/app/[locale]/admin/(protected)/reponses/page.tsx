import { AdminBoundary } from "@/features/admin-shell/ui/admin-boundary";
import { AdminPageHeader } from "@/features/admin-shell/ui/admin-page-header";
import { getTranslations } from "next-intl/server";
import { yamlWhoIsWhoSource } from "@/features/games/who-is-who/infrastructure/yaml-who-is-who-source";
import { createSupabaseGuestDirectory } from "@/features/guests/infrastructure/supabase-guest-directory";
import { GuestList } from "@/features/guests/ui/guest-list";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";
import { initLocale } from "@/i18n/init-page";
import { createSupabaseServerClient } from "@/shared/supabase/server";

async function RepliesPageContent() {
  const locale = await initLocale();
  const t = await getTranslations("admin.nav");
  const [guests, whoIsWho, wedding] = await Promise.all([
    createSupabaseGuestDirectory(await createSupabaseServerClient()).list(),
    yamlWhoIsWhoSource.load(locale),
    yamlWeddingSource.load(locale),
  ]);

  return (
    <>
      <AdminPageHeader index="02" title={t("rsvp")} />
      <section className="soft-shadow rounded-[24px] bg-paper p-5 ring-1 ring-ink/8 sm:p-7">
        <GuestList guests={guests} whoPrompts={whoIsWho.questions} couple={wedding.couple} days={wedding.days} />
      </section>
    </>
  );
}

export default function RepliesPage() {
  return (
    <AdminBoundary>
      <RepliesPageContent />
    </AdminBoundary>
  );
}
