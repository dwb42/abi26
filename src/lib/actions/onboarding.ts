"use server";

import { db } from "@/lib/db";
import { student, subject } from "@/lib/db/schema";
import { revalidatePath } from "next/cache";

interface OnboardingInput {
  studentName: string;
  subjects: {
    name: string;
    examDate: string;
    color: string;
    sortOrder: number;
  }[];
}

export async function completeOnboarding(data: OnboardingInput) {
  if (!data.studentName.trim()) {
    throw new Error("Name darf nicht leer sein.");
  }
  if (data.subjects.length !== 3) {
    throw new Error("Es müssen genau 3 Fächer angegeben werden.");
  }

  const today = new Date().toISOString().split("T")[0];
  for (const sub of data.subjects) {
    if (!sub.name.trim()) throw new Error("Fachname darf nicht leer sein.");
    if (sub.examDate < today) throw new Error("Klausurdatum muss in der Zukunft liegen.");
  }

  // Create student
  const [s] = db
    .insert(student)
    .values({ name: data.studentName.trim() })
    .returning()
    .all();

  // Create subjects
  for (const sub of data.subjects) {
    db.insert(subject)
      .values({
        studentId: s.id,
        name: sub.name.trim(),
        color: sub.color,
        examDate: sub.examDate,
        sortOrder: sub.sortOrder,
      })
      .run();
  }

  revalidatePath("/");
}
