"use client";

import { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { CountdownBadge } from "@/components/shared/CountdownBadge";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Clock, CheckCircle2, BookOpen, ChevronRight } from "lucide-react";
import { formatMinutes, formatDate } from "@/lib/utils/dates";
import { createTopic } from "@/lib/actions/topic";

interface TopicData {
  id: string;
  name: string;
  description: string;
  totalMinutes: number;
  totalTasks: number;
  lastStudied: string | null;
}

interface SubjectDetailData {
  id: string;
  name: string;
  color: string;
  examDate: string;
  daysUntilExam: number;
  totalMinutes: number;
  totalTasks: number;
  topics: TopicData[];
}

interface SubjectForShell {
  id: string;
  name: string;
  color: string;
  topics: { id: string; name: string }[];
}

export function SubjectDetailPage({
  detail,
  subjects,
}: {
  detail: SubjectDetailData;
  subjects: SubjectForShell[];
}) {
  const [addTopicOpen, setAddTopicOpen] = useState(false);
  const [newTopicName, setNewTopicName] = useState("");
  const [newTopicDesc, setNewTopicDesc] = useState("");
  const [saving, setSaving] = useState(false);

  const maxMinutes = Math.max(...detail.topics.map((t) => t.totalMinutes), 1);

  const handleAddTopic = async () => {
    if (!newTopicName.trim()) return;
    setSaving(true);
    try {
      await createTopic({
        subjectId: detail.id,
        name: newTopicName.trim(),
        description: newTopicDesc.trim(),
      });
      setNewTopicName("");
      setNewTopicDesc("");
      setAddTopicOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell subjects={subjects}>
      <PageHeader
        title={detail.name}
        showBack
        rightAction={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAddTopicOpen(true)}
            className="h-8 px-2"
          >
            <Plus className="h-4 w-4" />
          </Button>
        }
      />

      <div className="px-4 pt-4 flex flex-col gap-5">
        {/* Subject stats */}
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-3">
              <CountdownBadge days={detail.daysUntilExam} />
              <span className="text-xs text-muted-foreground">
                Klausur am {formatDate(detail.examDate)}
              </span>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {formatMinutes(detail.totalMinutes)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {detail.totalTasks} Aufgaben
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Topics */}
        {detail.topics.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="h-8 w-8" />}
            title="Noch keine Themen"
            description="Lege Unterthemen an, um deinen Lernfortschritt zu tracken."
            action={
              <Button
                onClick={() => setAddTopicOpen(true)}
                className="rounded-xl"
              >
                <Plus className="h-4 w-4 mr-1" /> Thema anlegen
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-muted-foreground">
              Themen ({detail.topics.length})
            </h2>
            {detail.topics.map((topic) => (
              <Link
                key={topic.id}
                href={`/subjects/${detail.id}/topics/${topic.id}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border active:scale-[0.98] transition-transform"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{topic.name}</p>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-muted-foreground">
                    <span>{formatMinutes(topic.totalMinutes)}</span>
                    <span>{topic.totalTasks} Aufgaben</span>
                  </div>
                  <ProgressBar
                    value={topic.totalMinutes}
                    max={maxMinutes}
                    color={detail.color}
                    className="mt-2"
                  />
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
              </Link>
            ))}

            <Button
              variant="outline"
              onClick={() => setAddTopicOpen(true)}
              className="mt-2 rounded-xl"
            >
              <Plus className="h-4 w-4 mr-1" /> Thema hinzufügen
            </Button>
          </div>
        )}
      </div>

      {/* Add topic sheet */}
      <Sheet open={addTopicOpen} onOpenChange={setAddTopicOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl max-w-lg mx-auto">
          <SheetHeader>
            <SheetTitle>Neues Thema</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-4 pt-4 pb-6">
            <div>
              <Label htmlFor="topicName">Name</Label>
              <Input
                id="topicName"
                value={newTopicName}
                onChange={(e) => setNewTopicName(e.target.value)}
                placeholder="z.B. Analysis"
                autoFocus
                className="mt-1.5 h-11 text-base"
              />
            </div>
            <div>
              <Label htmlFor="topicDesc">Beschreibung (optional)</Label>
              <textarea
                id="topicDesc"
                value={newTopicDesc}
                onChange={(e) => setNewTopicDesc(e.target.value)}
                placeholder="Worum geht es in diesem Thema?"
                rows={3}
                className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-base"
              />
            </div>
            <Button
              onClick={handleAddTopic}
              disabled={!newTopicName.trim() || saving}
              className="w-full h-12 text-base rounded-xl"
            >
              {saving ? "Wird angelegt..." : "Thema anlegen"}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </AppShell>
  );
}
