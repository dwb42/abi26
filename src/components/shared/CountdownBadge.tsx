import { cn } from "@/lib/utils";

interface CountdownBadgeProps {
  days: number;
  className?: string;
}

export function CountdownBadge({ days, className }: CountdownBadgeProps) {
  const colorClass =
    days < 0
      ? "text-muted-foreground"
      : days <= 7
        ? "text-red-600"
        : days <= 14
          ? "text-orange-500"
          : days <= 30
            ? "text-yellow-600"
            : "text-muted-foreground";

  const label =
    days < 0
      ? "Geschafft!"
      : days === 0
        ? "Heute!"
        : days === 1
          ? "Morgen"
          : `${days} Tage`;

  return (
    <span className={cn("text-sm font-medium", colorClass, className)}>
      {label}
    </span>
  );
}
