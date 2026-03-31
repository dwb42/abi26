import { Flame } from "lucide-react";

export function StreakBadge({ current }: { current: number }) {
  if (current === 0) return null;

  return (
    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-600">
      <Flame className="h-3.5 w-3.5" />
      <span className="text-xs font-semibold">Tag {current}</span>
    </div>
  );
}
