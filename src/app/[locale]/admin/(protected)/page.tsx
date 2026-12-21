import { AdminBoundary } from "@/features/admin-shell/ui/admin-boundary";
import { AdminPageHeader } from "@/features/admin-shell/ui/admin-page-header";
import { getTranslations } from "next-intl/server";
import { countArrivals } from "@/features/access-control/infrastructure/supabase-arrivals";
import { yamlWhoIsWhoSource } from "@/features/games/who-is-who/infrastructure/yaml-who-is-who-source";
import { summarize } from "@/features/guests/domain/guest";
import { createSupabaseGuestDirectory } from "@/features/guests/infrastructure/supabase-guest-directory";
import { GuestList } from "@/features/guests/ui/guest-list";
import { StatsGrid } from "@/features/guests/ui/stats-grid";
import { yamlWeddingSource } from "@/features/wedding/infrastructure/yaml-wedding-source";
import { initLocale } from "@/i18n/init-page";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { Section } from "@/shared/ui/section";

async function DashboardPageContent() {
  const locale = await initLocale();
  const t = await getTranslations("admin");
  const supabase = await createSupabaseServerClient();
  const [guests, arrivals, whoIsWho, wedding] = await Promise.all([
    createSupabaseGuestDirectory(supabase).list(),
    countArrivals(supabase),
    yamlWhoIsWhoSource.load(locale),
    yamlWeddingSource.load(locale),
  ]);
  const pending = guests.filter((guest) => guest.status === "pending");

  return (
    <>
      <AdminPageHeader index="01" title={t("nav.dashboard")} />
      <StatsGrid stats={summarize(guests)} arrivals={arrivals} />
      <Section title={t("dashboard.pending")} shot="RSVP">
        <GuestList guests={pending} whoPrompts={whoIsWho.questions} couple={wedding.couple} days={wedding.days} />
      </Section>
    </>
  );
}

export default function DashboardPage() {
  return (
    <AdminBoundary>
      <DashboardPageContent />
    </AdminBoundary>
  );
}
