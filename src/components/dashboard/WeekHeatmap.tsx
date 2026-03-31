import { Card, CardContent } from "@/components/ui/card";
import { weekdayShort } from "@/lib/utils/dates";
import { cn } from "@/lib/utils";

interface WeekActivity {
  date: string;
  totalMinutes: number;
}

export function WeekHeatmap({ activity }: { activity: WeekActivity[] }) {
  const maxMinutes = Math.max(...activity.map((a) => a.totalMinutes), 1);

  return (
    <Card>
      <CardContent className="py-4">
        <p className="text-xs font-medium text-muted-foreground mb-3">Diese Woche</p>
        <div className="grid grid-cols-7 gap-1.5">
          {activity.map((day) => {
            const intensity = day.totalMinutes / maxMinutes;
            return (
              <div key={day.date} className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    "w-full aspect-square rounded-md transition-colors",
                    day.totalMinutes === 0
                      ? "bg-muted"
                      : intensity < 0.33
                        ? "bg-primary/30"
                        : intensity < 0.66
                          ? "bg-primary/60"
                          : "bg-primary"
                  )}
                />
                <span className="text-[9px] text-muted-foreground">
                  {weekdayShort(day.date)}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
