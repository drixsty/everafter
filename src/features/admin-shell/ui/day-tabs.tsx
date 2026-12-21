import { getTranslations } from "next-intl/server";
import { weddingDays } from "@/config/wedding";
import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";

interface DayTabsProps {
  readonly pathname: "/admin/places" | "/admin/invitations";
  readonly current: number;
}

export async function DayTabs({ pathname, current }: DayTabsProps) {
  const t = await getTranslations("wedding.days");
  return (
    <nav className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto self-start rounded-full bg-ecru p-1 ring-1 ring-ink/6">
      {weddingDays.map((day) => {
        const active = day.id === current;
        return (
          <Link
            key={day.id}
            href={{ pathname, query: { jour: day.id } }}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-medium transition-all duration-200",
              active ? "bg-ink text-paper shadow-sm" : "text-zinc hover:text-ink",
            )}
          >
            {active ? <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-cobalt" /> : null}
            <span>{t(day.code)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
