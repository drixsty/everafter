import { AdminBoundary } from "@/features/admin-shell/ui/admin-boundary";
import { getTranslations } from "next-intl/server";
import { createSupabaseGuestDirectory } from "@/features/guests/infrastructure/supabase-guest-directory";
import { GuestList } from "@/features/guests/ui/guest-list";
import { createSupabaseServerClient } from "@/shared/supabase/server";

async function RepliesPageContent() {
  const t = await getTranslations("admin.nav");
  const guests = await createSupabaseGuestDirectory(await createSupabaseServerClient()).list();

  return (
    <>
      <h1 className="title-display text-6xl">{t("rsvp")}</h1>
      <GuestList guests={guests} />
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
