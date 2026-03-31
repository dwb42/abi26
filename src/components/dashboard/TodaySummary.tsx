import { Card, CardContent } from "@/components/ui/card";
import { Clock, CheckCircle2 } from "lucide-react";
import { formatMinutes } from "@/lib/utils/dates";

export function TodaySummary({
  minutes,
  tasks,
}: {
  minutes: number;
  tasks: number;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-around py-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-lg font-semibold">{formatMinutes(minutes)}</p>
            <p className="text-[10px] text-muted-foreground">Heute gelernt</p>
          </div>
        </div>
        <div className="w-px h-8 bg-border" />
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="text-lg font-semibold">{tasks}</p>
            <p className="text-[10px] text-muted-foreground">Aufgaben</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
