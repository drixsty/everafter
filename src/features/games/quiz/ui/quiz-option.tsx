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
        "flex min-h-14 items-center gap-4 rounded-2xl border-2 px-4 text-left font-medium transition duration-200 ease-studio",
        state === "idle" && "border-ink bg-paper hover:-translate-y-0.5 hover:bg-sun",
        state === "right" && "border-ink bg-leaf",
        state === "wrong" && "border-ink bg-coral line-through",
        state === "dimmed" && "border-line bg-paper text-muted",
      )}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-current font-mono text-xs">
        {letters[index]}
      </span>
      <span>{label}</span>
    </button>
  );
}
