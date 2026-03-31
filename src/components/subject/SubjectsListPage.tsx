"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { ChevronRight } from "lucide-react";

interface Topic {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
}

interface Subject {
  id: string;
  name: string;
  color: string;
  examDate: string;
  topics: Topic[];
}

export function SubjectsListPage({ subjects }: { subjects: Subject[] }) {
  const subjectsForShell = subjects.map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color,
    topics: s.topics.map((t) => ({ id: t.id, name: t.name })),
  }));

  return (
    <AppShell subjects={subjectsForShell}>
      <PageHeader title="Fächer" />
      <div className="px-4 pt-4 flex flex-col gap-3">
        {subjects.map((sub) => (
          <Link
            key={sub.id}
            href={`/subjects/${sub.id}`}
            className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border active:scale-[0.98] transition-transform"
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
              style={{ backgroundColor: sub.color }}
            >
              {sub.name.slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{sub.name}</p>
              <p className="text-xs text-muted-foreground">
                {sub.topics.length} {sub.topics.length === 1 ? "Thema" : "Themen"}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
