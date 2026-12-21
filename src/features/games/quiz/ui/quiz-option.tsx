import { cn } from "@/shared/lib/cn";

interface QuizOptionProps {
  readonly label: string;
  readonly index: number;
  readonly state: "idle" | "right" | "wrong" | "dimmed";
  readonly disabled: boolean;
  readonly onPick: (index: number) => void;
}

const letters = ["A", "B", "C", "D"];

export function QuizOption({ label, index, state, disabled, onPick }: QuizOptionProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(index)}
      className={cn(
        "flex min-h-12 cursor-pointer items-center gap-2 rounded-full border px-3 py-2.5 text-left text-xs leading-snug transition-colors disabled:cursor-default sm:min-h-[52px] sm:gap-3 sm:px-4 sm:text-sm",
        state === "idle" && "border-line bg-paper text-ink hover:border-cobalt hover:bg-ndop-soft/35",
        state === "right" && "border-sage bg-sage/10 text-ink",
        state === "wrong" && "border-terre bg-terre/10 text-terre line-through",
        state === "dimmed" && "border-line/60 bg-ecru/45 text-muted",
      )}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        {letters[index]}
      </span>
      <span className="font-medium">{label}</span>
    </button>
  );
}
