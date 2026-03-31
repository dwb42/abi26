"use client";

import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/shared/Stepper";
import { cn } from "@/lib/utils";
import { MINUTE_STEP, MINUTE_PRESETS } from "@/lib/constants";
import { createStudyLog } from "@/lib/actions/study-log";
import { formatMinutes } from "@/lib/utils/dates";

interface Subject {
  id: string;
  name: string;
  color: string;
  topics: { id: string; name: string }[];
}

interface QuickLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subjects: Subject[];
}

const STORAGE_KEY = "quicklog-last";

export function QuickLogSheet({ open, onOpenChange, subjects }: QuickLogSheetProps) {
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [minutes, setMinutes] = useState(30);
  const [tasks, setTasks] = useState(0);
  const [saving, setSaving] = useState(false);

  // Restore last selection
  useEffect(() => {
    if (open && subjects.length > 0) {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        const subjectId = subjects.find((s) => s.id === saved.subjectId)?.id || subjects[0].id;
        setSelectedSubjectId(subjectId);
        const sub = subjects.find((s) => s.id === subjectId);
        const topicId = sub?.topics.find((t) => t.id === saved.topicId)?.id || sub?.topics[0]?.id || "";
        setSelectedTopicId(topicId);
      } catch {
        setSelectedSubjectId(subjects[0].id);
        const firstTopic = subjects[0].topics[0]?.id || "";
        setSelectedTopicId(firstTopic);
      }
      setMinutes(30);
      setTasks(0);
    }
  }, [open, subjects]);

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
  const topics = selectedSubject?.topics || [];

  const handleSubjectChange = (id: string) => {
    setSelectedSubjectId(id);
    const sub = subjects.find((s) => s.id === id);
    setSelectedTopicId(sub?.topics[0]?.id || "");
  };

  const canSave = selectedTopicId && (minutes > 0 || tasks > 0);

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await createStudyLog({
        topicId: selectedTopicId,
        date: new Date().toISOString().split("T")[0],
        minutesStudied: minutes,
        tasksCompleted: tasks,
      });
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ subjectId: selectedSubjectId, topicId: selectedTopicId })
      );
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-2xl max-w-lg mx-auto">
        <SheetHeader>
          <SheetTitle>Lernzeit eintragen</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col gap-5 pt-4 pb-6">
          {/* Subject chips */}
          <div className="flex gap-2">
            {subjects.map((sub) => (
              <button
                key={sub.id}
                onClick={() => handleSubjectChange(sub.id)}
                className={cn(
                  "flex-1 py-2.5 rounded-xl text-sm font-medium transition-all",
                  selectedSubjectId === sub.id
                    ? "text-white shadow-sm"
                    : "bg-muted text-muted-foreground"
                )}
                style={
                  selectedSubjectId === sub.id
                    ? { backgroundColor: sub.color }
                    : undefined
                }
              >
                {sub.name}
              </button>
            ))}
          </div>

          {/* Topic select */}
          {topics.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm transition-colors",
                    selectedTopicId === topic.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {topic.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-2">
              Noch keine Themen angelegt.
            </p>
          )}

          {/* Time presets */}
          <div className="flex gap-2">
            {MINUTE_PRESETS.map((preset) => (
              <button
                key={preset}
                onClick={() => setMinutes(preset)}
                className={cn(
                  "flex-1 py-2 rounded-lg text-sm font-medium transition-colors",
                  minutes === preset
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {formatMinutes(preset)}
              </button>
            ))}
          </div>

          {/* Minutes stepper */}
          <Stepper
            value={minutes}
            onChange={setMinutes}
            step={MINUTE_STEP}
            min={0}
            max={300}
            label="Lernzeit"
            formatValue={formatMinutes}
          />

          {/* Tasks stepper */}
          <Stepper
            value={tasks}
            onChange={setTasks}
            step={1}
            min={0}
            max={100}
            label="Aufgaben"
          />

          {/* Save button */}
          <Button
            onClick={handleSave}
            disabled={!canSave || saving}
            className="w-full h-12 text-base font-medium rounded-xl"
          >
            {saving ? "Wird gespeichert..." : "Speichern"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
