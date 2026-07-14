import { cn } from "@/lib/utils";

export function Chip({
  children,
  className,
  dot,
}: {
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wide",
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}

export function SelectableChip({
  selected,
  onClick,
  children,
  selectedClassName = "border-indigo bg-indigo-soft text-indigo",
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  selectedClassName?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold transition-colors",
        selected ? selectedClassName : "border-line bg-white text-slate hover:border-slate-light"
      )}
    >
      {children}
    </button>
  );
}
