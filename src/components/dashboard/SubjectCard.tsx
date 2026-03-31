import Link from "next/link";
import { CountdownBadge } from "@/components/shared/CountdownBadge";
import { formatMinutes } from "@/lib/utils/dates";

interface SubjectData {
  id: string;
  name: string;
  color: string;
  daysUntilExam: number;
  totalMinutes: number;
  totalTasks: number;
  topicCount: number;
}

export function SubjectCard({ subject }: { subject: SubjectData }) {
  return (
    <Link
      href={`/subjects/${subject.id}`}
      className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-card border border-border active:scale-[0.97] transition-transform"
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
        style={{ backgroundColor: subject.color }}
      >
        {subject.name.slice(0, 2)}
      </div>
      <span className="text-xs font-medium text-center truncate w-full">
        {subject.name}
      </span>
      <CountdownBadge days={subject.daysUntilExam} className="text-xs" />
      <span className="text-[10px] text-muted-foreground">
        {formatMinutes(subject.totalMinutes)}
      </span>
    </Link>
  );
}
