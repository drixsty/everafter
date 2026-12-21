import { AdminBoundary } from "@/features/admin-shell/ui/admin-boundary";
import { AdminPageHeader } from "@/features/admin-shell/ui/admin-page-header";
import { getTranslations } from "next-intl/server";
import { resolveDay } from "@/features/admin-shell/domain/day-param";
import { DayTabs } from "@/features/admin-shell/ui/day-tabs";
import { fullName } from "@/features/guests/domain/guest";
import { createSupabaseGuestDirectory } from "@/features/guests/infrastructure/supabase-guest-directory";
import { createSupabaseSeatingRepository } from "@/features/seating/infrastructure/supabase-seating-repository";
import { AddTableForm } from "@/features/seating/ui/add-table-form";
import { AssignSeatForm } from "@/features/seating/ui/assign-seat-form";
import { TableCard } from "@/features/seating/ui/table-card";
import { createSupabaseServerClient } from "@/shared/supabase/server";
import { Section } from "@/shared/ui/section";

interface SeatingPageProps {
  readonly searchParams: Promise<{ jour?: string }>;
}

async function SeatingPageContent({ searchParams }: SeatingPageProps) {
  const t = await getTranslations("admin");
  const day = resolveDay((await searchParams).jour);
  const supabase = await createSupabaseServerClient();
  const seating = createSupabaseSeatingRepository(supabase);
  const [tables, assignments, guests] = await Promise.all([
    seating.tables(day.id),
    seating.assignments(day.id),
    createSupabaseGuestDirectory(supabase).list(),
  ]);

  const attending = guests.filter((guest) => guest.status === "approved" && guest.days.includes(day.id));
  const nameOf = new Map(attending.map((guest) => [guest.id, fullName(guest)]));

  return (
    <>
      <AdminPageHeader
        index="03"
        title={t("nav.seating")}
        aside={<DayTabs pathname="/admin/places" current={day.id} />}
      />
      {day.hasSeating ? (
        <>
          <Section title={t("seating.assign")}>
            <AssignSeatForm
              dayId={day.id}
              tables={tables}
              guests={attending.map((guest) => ({ id: guest.id, name: fullName(guest) }))}
            />
          </Section>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tables.map((table) => (
              <TableCard
                key={table.id}
                table={table}
                seated={assignments
                  .filter((item) => item.tableId === table.id)
                  .map((item) => ({ seat: item.seatNumber, name: nameOf.get(item.guestId) ?? "—" }))}
              />
            ))}
          </div>
          <Section title={t("seating.addTable")}>
            <AddTableForm dayId={day.id} />
          </Section>
        </>
      ) : (
        <p className="rounded-[24px] border border-dashed border-line bg-paper/70 p-8 text-sm text-zinc">
          {t("seating.noSeating")}
        </p>
      )}
    </>
  );
}

export default function SeatingPage(props: SeatingPageProps) {
  return (
    <AdminBoundary>
      <SeatingPageContent {...props} />
    </AdminBoundary>
  );
}
