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
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-4 py-2.5 text-left text-sm transition-colors disabled:cursor-default",
        state === "idle" && "border-line bg-paper text-ink hover:border-ndop hover:bg-cream/50",
        state === "right" && "border-sage bg-sage/8 text-ink",
        state === "wrong" && "border-terre bg-terre/8 text-terre line-through",
        state === "dimmed" && "border-line/60 bg-cream/30 text-muted",
      )}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        {letters[index]}
      </span>
      <span className="font-medium">{label}</span>
    </button>
  );
}
