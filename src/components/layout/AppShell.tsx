"use client";

import { useState } from "react";
import { BottomNav } from "./BottomNav";
import { QuickLogSheet } from "@/components/quick-log/QuickLogSheet";

interface Subject {
  id: string;
  name: string;
  color: string;
  topics: { id: string; name: string }[];
}

export function AppShell({
  children,
  subjects,
}: {
  children: React.ReactNode;
  subjects: Subject[];
}) {
  const [quickLogOpen, setQuickLogOpen] = useState(false);

  return (
    <>
      <main className="flex-1 pb-20 max-w-lg mx-auto w-full">{children}</main>
      <BottomNav onQuickLog={() => setQuickLogOpen(true)} />
      <QuickLogSheet
        open={quickLogOpen}
        onOpenChange={setQuickLogOpen}
        subjects={subjects}
      />
    </>
  );
}
