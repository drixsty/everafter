import { AdminBoundary } from "@/features/admin-shell/ui/admin-boundary";
import { AdminPageHeader } from "@/features/admin-shell/ui/admin-page-header";
import { getTranslations } from "next-intl/server";
import { createSupabaseGuestDirectory } from "@/features/guests/infrastructure/supabase-guest-directory";
import { GuestList } from "@/features/guests/ui/guest-list";
import { createSupabaseServerClient } from "@/shared/supabase/server";

async function RepliesPageContent() {
  const t = await getTranslations("admin.nav");
  const guests = await createSupabaseGuestDirectory(await createSupabaseServerClient()).list();

  return (
    <>
      <AdminPageHeader index="02" title={t("rsvp")} />
      <section className="soft-shadow rounded-[24px] bg-paper p-5 ring-1 ring-ink/8 sm:p-7">
        <GuestList guests={guests} />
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
