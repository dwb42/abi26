"use server";

import { db } from "@/lib/db";
import { subject } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

interface CreateSubjectInput {
  studentId: string;
  name: string;
  color: string;
  examDate: string;
  sortOrder: number;
}

export async function createSubject(data: CreateSubjectInput) {
  const [row] = db.insert(subject).values(data).returning().all();
  revalidatePath("/");
  return row;
}

export async function updateSubject(
  id: string,
  data: { name?: string; examDate?: string; color?: string }
) {
  const [row] = db.update(subject).set(data).where(eq(subject.id, id)).returning().all();
  revalidatePath("/");
  return row;
}
