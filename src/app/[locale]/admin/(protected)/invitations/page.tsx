import { AdminBoundary } from "@/features/admin-shell/ui/admin-boundary";
import { AdminPageHeader } from "@/features/admin-shell/ui/admin-page-header";
import { getLocale, getTranslations } from "next-intl/server";
import { resolveDay } from "@/features/admin-shell/domain/day-param";
import { DayTabs } from "@/features/admin-shell/ui/day-tabs";
import { fullName } from "@/features/guests/domain/guest";
import { createSupabaseGuestDirectory } from "@/features/guests/infrastructure/supabase-guest-directory";
import { invitationPath } from "@/features/invitations/domain/invitation";
import { createSupabaseInvitationCatalog } from "@/features/invitations/infrastructure/supabase-invitation-repository";
import { InvitationRow } from "@/features/invitations/ui/invitation-row";
import { createSupabaseSeatingRepository } from "@/features/seating/infrastructure/supabase-seating-repository";
import { getPathname } from "@/i18n/navigation";
import { siteUrl } from "@/shared/lib/site-url";
import { createSupabaseServerClient } from "@/shared/supabase/server";

interface InvitationsPageProps {
  readonly searchParams: Promise<{ jour?: string }>;
}

async function InvitationsPageContent({ searchParams }: InvitationsPageProps) {
  const t = await getTranslations("admin");
  const tDays = await getTranslations("wedding.days");
  const tInvitation = await getTranslations("invitation");
  const locale = await getLocale();
  const day = resolveDay((await searchParams).jour);
  const supabase = await createSupabaseServerClient();
  const seating = createSupabaseSeatingRepository(supabase);

  const [guests, invitations, tables, assignments] = await Promise.all([
    createSupabaseGuestDirectory(supabase).list(),
    createSupabaseInvitationCatalog(supabase).listActive(day.id),
    seating.tables(day.id),
    seating.assignments(day.id),
  ]);

  const attending = guests.filter((guest) => guest.status === "approved" && guest.days.includes(day.id));
  const tableLabel = new Map(tables.map((table) => [table.id, table.label]));
  const seatLabel = (guestId: string) => {
    const seat = assignments.find((item) => item.guestId === guestId);
    return seat ? `${tInvitation("table")} ${tableLabel.get(seat.tableId)} · ${tInvitation("seat")} ${seat.seatNumber}` : null;
  };
  const urlFor = (token: string) => `${siteUrl()}${getPathname({ href: invitationPath(token), locale })}`;

  return (
    <>
      <AdminPageHeader
        index="04"
        title={t("nav.invitations")}
        aside={<DayTabs pathname="/admin/invitations" current={day.id} />}
      />
      <section className="soft-shadow rounded-[24px] bg-paper p-5 ring-1 ring-ink/8 sm:p-7">
        <ul className="divide-y divide-line">
          {attending.map((guest) => {
            const invitation = invitations.find((item) => item.guestId === guest.id);
            return (
              <InvitationRow
                key={guest.id}
                guest={{ id: guest.id, name: fullName(guest), phone: guest.phone }}
                dayId={day.id}
                dayLabel={tDays(day.code)}
                seatLabel={seatLabel(guest.id)}
                needsSeat={day.hasSeating}
                invitation={invitation ? { id: invitation.id, url: urlFor(invitation.token) } : null}
              />
            );
          })}
        </ul>
      </section>
    </>
  );
}

export default function InvitationsPage(props: InvitationsPageProps) {
  return (
    <AdminBoundary>
      <InvitationsPageContent {...props} />
    </AdminBoundary>
  );
}
