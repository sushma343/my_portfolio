import { cn } from "@/lib/utils";
import { STATUS_LABELS, type ProjectStatus } from "@/lib/portfolio";

export function Tag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border border-border bg-background px-2 py-1 font-mono text-[0.72rem] leading-none text-foreground/80",
        className,
      )}
    >
      {children}
    </span>
  );
}

const dot: Record<ProjectStatus, string> = {
  planning: "bg-muted-foreground",
  in_progress: "bg-brand",
  completed: "bg-foreground",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="eyebrow inline-flex items-center gap-2 text-muted-foreground">
      <span aria-hidden className={cn("size-1.5 rounded-full", dot[status])} />
      {STATUS_LABELS[status]}
    </span>
  );
}
