"use client";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, CheckCircle2, Trash2 } from "lucide-react";
import { formatMinutes, formatDate, weekdayShort } from "@/lib/utils/dates";
import { deleteStudyLog } from "@/lib/actions/study-log";
import { cn } from "@/lib/utils";

interface StudyLogEntry {
  id: string;
  date: string;
  minutesStudied: number;
  tasksCompleted: number;
}

interface WeekDay {
  date: string;
  minutes: number;
}

interface TopicDetailData {
  id: string;
  name: string;
  description: string;
  subjectName: string;
  subjectColor: string;
  totalMinutes: number;
  totalTasks: number;
  recentLogs: StudyLogEntry[];
  weekActivity: WeekDay[];
}

interface SubjectForShell {
  id: string;
  name: string;
  color: string;
  topics: { id: string; name: string }[];
}

export function TopicDetailPage({
  detail,
  subjects,
}: {
  detail: TopicDetailData;
  subjects: SubjectForShell[];
}) {
  const maxWeekMinutes = Math.max(...detail.weekActivity.map((d) => d.minutes), 1);

  return (
    <AppShell subjects={subjects}>
      <PageHeader title={detail.name} showBack />

      <div className="px-4 pt-4 flex flex-col gap-5">
        {/* Subject badge */}
        <div className="flex items-center gap-2">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: detail.subjectColor }}
          />
          <span className="text-sm text-muted-foreground">{detail.subjectName}</span>
        </div>

        {/* Description */}
        {detail.description && (
          <p className="text-sm text-muted-foreground">{detail.description}</p>
        )}

        {/* Stats */}
        <Card>
          <CardContent className="flex items-center justify-around py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-lg font-semibold">{formatMinutes(detail.totalMinutes)}</p>
                <p className="text-[10px] text-muted-foreground">Gesamt</p>
              </div>
            </div>
            <div className="w-px h-8 bg-border" />
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-lg font-semibold">{detail.totalTasks}</p>
                <p className="text-[10px] text-muted-foreground">Aufgaben</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Week mini chart */}
        <Card>
          <CardContent className="py-4">
            <p className="text-xs font-medium text-muted-foreground mb-3">Letzte 7 Tage</p>
            <div className="flex items-end gap-1.5 h-16">
              {detail.weekActivity.map((day) => {
                const height = day.minutes > 0 ? Math.max((day.minutes / maxWeekMinutes) * 100, 10) : 4;
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={cn(
                        "w-full rounded-sm transition-all",
                        day.minutes > 0 ? "" : "bg-muted"
                      )}
                      style={{
                        height: `${height}%`,
                        backgroundColor: day.minutes > 0 ? detail.subjectColor : undefined,
                        opacity: day.minutes > 0 ? 0.7 : undefined,
                      }}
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

        {/* Recent logs */}
        {detail.recentLogs.length > 0 && (
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-muted-foreground">Letzte Einträge</h2>
            {detail.recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between p-3 rounded-xl bg-card border border-border"
              >
                <div>
                  <p className="text-sm font-medium">{formatDate(log.date)}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground">
                    {log.minutesStudied > 0 && <span>{formatMinutes(log.minutesStudied)}</span>}
                    {log.tasksCompleted > 0 && <span>{log.tasksCompleted} Aufgaben</span>}
                  </div>
                </div>
                <button
                  onClick={() => deleteStudyLog(log.id)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-destructive active:bg-muted transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
