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
        "flex min-h-14 items-center gap-4 border px-4 text-left transition-colors duration-200 ease-studio",
        state === "idle" && "border-ink hover:bg-ink hover:text-snow",
        state === "right" && "border-ndop bg-ndop text-snow",
        state === "wrong" && "border-ink bg-ink text-snow line-through",
        state === "dimmed" && "border-line text-muted",
      )}
    >
      <span className="font-mono text-xs">{letters[index]}</span>
      <span>{label}</span>
    </button>
  );
}
