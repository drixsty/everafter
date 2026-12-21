import type { VenueTable } from "../domain/seating";

interface TableCardProps {
  readonly table: VenueTable;
  readonly seated: readonly { readonly seat: number; readonly name: string }[];
}

/** Une table : carte studio sobre avec jauge d'occupation et places numérotées en pilules. */
export function TableCard({ table, seated }: TableCardProps) {
  const bySeat = new Map(seated.map((item) => [item.seat, item.name]));
  const ratio = table.capacity > 0 ? Math.round((seated.length / table.capacity) * 100) : 0;

  return (
    <article className="soft-shadow flex flex-col gap-4 rounded-[24px] bg-paper p-5 ring-1 ring-ink/8">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="title-display text-2xl text-ink">{table.label}</h3>
          <span className="rounded-full bg-ecru px-2.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-zinc">
            {seated.length}/{table.capacity}
          </span>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-line">
          <span className="block h-full rounded-full bg-cobalt transition-all" style={{ width: `${ratio}%` }} />
        </div>
      </div>

      <ol className="grid grid-cols-2 gap-1.5 text-xs">
        {Array.from({ length: table.capacity }, (_, index) => {
          const name = bySeat.get(index + 1);
          return (
            <li
              key={index}
              className={
                name
                  ? "flex items-center gap-1.5 truncate rounded-2xl bg-ink px-2.5 py-1.5 font-medium text-paper"
                  : "flex items-center gap-1.5 rounded-2xl bg-ecru/70 px-2.5 py-1.5 text-muted"
              }
            >
              <span className="font-mono text-[10px] opacity-65">{String(index + 1).padStart(2, "0")}</span>
              <span className="truncate">{name ?? "—"}</span>
            </li>
          );
        })}
      </ol>
    </article>
  );
}
