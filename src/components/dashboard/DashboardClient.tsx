"use client";

import { AppShell } from "@/components/layout/AppShell";
import { SubjectCard } from "./SubjectCard";
import { TodaySummary } from "./TodaySummary";
import { StreakBadge } from "./StreakBadge";
import { WeekHeatmap } from "./WeekHeatmap";
import { getGreeting } from "@/lib/utils/motivation";

interface SubjectData {
  id: string;
  name: string;
  color: string;
  examDate: string;
  daysUntilExam: number;
  totalMinutes: number;
  totalTasks: number;
  todayMinutes: number;
  todayTasks: number;
  topicCount: number;
}

interface DashboardData {
  studentName: string;
  subjects: SubjectData[];
  today: { totalMinutes: number; totalTasks: number };
  streak: { current: number; longest: number };
  weekActivity: { date: string; totalMinutes: number }[];
}

interface Subject {
  id: string;
  name: string;
  color: string;
  topics: { id: string; name: string }[];
}

export function DashboardClient({
  data,
  subjects,
}: {
  data: DashboardData;
  subjects: Subject[];
}) {
  const greeting = getGreeting(data.studentName, data.today.totalMinutes, data.streak.current);

  return (
    <AppShell subjects={subjects}>
      <div className="px-4 pt-4 pb-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{greeting}</p>
          </div>
          <StreakBadge current={data.streak.current} />
        </div>

        {/* Subject cards */}
        <div className="grid grid-cols-3 gap-3">
          {data.subjects.map((sub) => (
            <SubjectCard key={sub.id} subject={sub} />
          ))}
        </div>

        {/* Today summary */}
        <TodaySummary
          minutes={data.today.totalMinutes}
          tasks={data.today.totalTasks}
        />

        {/* Week heatmap */}
        <WeekHeatmap activity={data.weekActivity} />
      </div>
    </AppShell>
  );
}
