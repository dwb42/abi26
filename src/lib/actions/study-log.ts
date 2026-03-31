"use server";

import { db } from "@/lib/db";
import { studyLog } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

interface CreateStudyLogInput {
  topicId: string;
  date: string;
  minutesStudied: number;
  tasksCompleted: number;
}

export async function createStudyLog(data: CreateStudyLogInput) {
  if (data.minutesStudied <= 0 && data.tasksCompleted <= 0) {
    throw new Error("Mindestens Lernzeit oder Aufgaben müssen angegeben werden.");
  }

  const [row] = db
    .insert(studyLog)
    .values({
      topicId: data.topicId,
      date: data.date,
      minutesStudied: data.minutesStudied,
      tasksCompleted: data.tasksCompleted,
    })
    .returning()
    .all();

  revalidatePath("/");
  return row;
}

export async function deleteStudyLog(id: string) {
  db.delete(studyLog).where(eq(studyLog.id, id)).run();
  revalidatePath("/");
}
