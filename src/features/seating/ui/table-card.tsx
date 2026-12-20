import { MonoLabel } from "@/shared/ui/mono-label";
import type { VenueTable } from "../domain/seating";

interface TableCardProps {
  readonly table: VenueTable;
  readonly seated: readonly { readonly seat: number; readonly name: string }[];
}

/** Une table : places numérotées, occupées en indigo. */
export function TableCard({ table, seated }: TableCardProps) {
  const bySeat = new Map(seated.map((item) => [item.seat, item.name]));
  return (
    <article className="flex flex-col gap-3 border-t-2 border-ink pt-4">
      <div className="flex items-baseline justify-between">
        <h3 className="title-display text-2xl">{table.label}</h3>
        <MonoLabel>
          {seated.length}/{table.capacity}
        </MonoLabel>
      </div>
      <ol className="grid grid-cols-2 gap-1 text-sm">
        {Array.from({ length: table.capacity }, (_, index) => {
          const name = bySeat.get(index + 1);
          return (
            <li key={index} className={name ? "bg-ndop px-2 py-1 text-snow" : "bg-snow px-2 py-1 text-muted"}>
              <span className="font-mono text-xs">{String(index + 1).padStart(2, "0")}</span> {name ?? "—"}
            </li>
          );
        })}
      </ol>
    </article>
  );
}
