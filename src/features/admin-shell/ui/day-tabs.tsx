import { getTranslations } from "next-intl/server";
import { weddingDays } from "@/config/wedding";
import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";

interface DayTabsProps {
  readonly pathname: "/admin/places" | "/admin/invitations";
  readonly current: number;
}

export async function DayTabs({ pathname, current }: DayTabsProps) {
  const t = await getTranslations("admin.days");
  return (
    <nav className="flex flex-wrap gap-px bg-line">
      {weddingDays.map((day) => (
        <Link
          key={day.id}
          href={{ pathname, query: { jour: day.id } }}
          aria-current={day.id === current ? "page" : undefined}
          className={cn(
            "label-mono px-4 py-3",
            day.id === current ? "bg-ink text-snow" : "bg-white text-ink hover:bg-snow",
          )}
        >
          {t(day.code)}
        </Link>
      ))}
    </nav>
  );
}
