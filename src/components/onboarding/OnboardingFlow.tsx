"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SUBJECT_COLORS } from "@/lib/constants";
import { completeOnboarding } from "@/lib/actions/onboarding";

interface SubjectInput {
  name: string;
  examDate: string;
}

export function OnboardingFlow() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [subjects, setSubjects] = useState<SubjectInput[]>([
    { name: "", examDate: "" },
    { name: "", examDate: "" },
    { name: "", examDate: "" },
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const updateSubject = (index: number, field: keyof SubjectInput, value: string) => {
    setSubjects((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  };

  const canProceedStep1 = name.trim().length > 0;
  const canProceedStep2 = subjects.every(
    (s) => s.name.trim().length > 0 && s.examDate.length > 0
  );

  const handleFinish = async () => {
    setSaving(true);
    setError("");
    try {
      await completeOnboarding({
        studentName: name.trim(),
        subjects: subjects.map((s, i) => ({
          name: s.name.trim(),
          examDate: s.examDate,
          color: SUBJECT_COLORS[i].value,
          sortOrder: i,
        })),
      });
      router.push("/");
      router.refresh();
    } catch (e) {
      setError("Etwas ist schiefgelaufen. Bitte versuche es erneut.");
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col px-6 py-12 max-w-lg mx-auto">
      {/* Step indicator */}
      <div className="flex gap-2 mb-8">
        <div className={`h-1 flex-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-muted"}`} />
        <div className={`h-1 flex-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-muted"}`} />
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-6 flex-1">
          <div>
            <h1 className="text-2xl font-bold mb-2">Willkommen!</h1>
            <p className="text-muted-foreground">
              Wie heißt du?
            </p>
          </div>

          <div>
            <Label htmlFor="name">Dein Vorname</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="z.B. Enno"
              autoFocus
              className="mt-1.5 h-12 text-base"
              onKeyDown={(e) => e.key === "Enter" && canProceedStep1 && setStep(2)}
            />
          </div>

          <div className="mt-auto">
            <Button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className="w-full h-12 text-base rounded-xl"
            >
              Weiter
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-6 flex-1">
          <div>
            <h1 className="text-2xl font-bold mb-2">Deine 3 Abi-Fächer</h1>
            <p className="text-muted-foreground">
              Gib deine Hauptfächer und die Klausurtermine ein.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {subjects.map((subject, i) => (
              <div
                key={i}
                className="flex flex-col gap-2 p-4 rounded-xl border border-border"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: SUBJECT_COLORS[i].value }}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    Fach {i + 1}
                  </span>
                </div>
                <Input
                  value={subject.name}
                  onChange={(e) => updateSubject(i, "name", e.target.value)}
                  placeholder="z.B. Mathe"
                  className="h-11 text-base"
                />
                <Input
                  type="date"
                  value={subject.examDate}
                  onChange={(e) => updateSubject(i, "examDate", e.target.value)}
                  className="h-11 text-base"
                  min={new Date().toISOString().split("T")[0]}
                />
              </div>
            ))}
          </div>

          {error && (
            <p className="text-sm text-destructive text-center">{error}</p>
          )}

          <div className="mt-auto flex gap-3">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              className="h-12 rounded-xl"
            >
              Zurück
            </Button>
            <Button
              onClick={handleFinish}
              disabled={!canProceedStep2 || saving}
              className="flex-1 h-12 text-base rounded-xl"
            >
              {saving ? "Wird eingerichtet..." : "Los geht's"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
