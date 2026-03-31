"use server";

import { db } from "@/lib/db";
import { student } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function createStudent(name: string) {
  const [row] = db.insert(student).values({ name }).returning().all();
  revalidatePath("/");
  return row;
}

export async function updateStudent(id: string, name: string) {
  const [row] = db.update(student).set({ name }).where(eq(student.id, id)).returning().all();
  revalidatePath("/");
  return row;
}
