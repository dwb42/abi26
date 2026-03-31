"use server";

import { db } from "@/lib/db";
import { topic } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

interface CreateTopicInput {
  subjectId: string;
  name: string;
  description?: string;
}

export async function createTopic(data: CreateTopicInput) {
  // Get next sort order
  const existing = db
    .select()
    .from(topic)
    .where(eq(topic.subjectId, data.subjectId))
    .all();
  const nextOrder = existing.length;

  const [row] = db
    .insert(topic)
    .values({
      subjectId: data.subjectId,
      name: data.name,
      description: data.description || "",
      sortOrder: nextOrder,
    })
    .returning()
    .all();

  revalidatePath("/");
  return row;
}

export async function updateTopic(
  id: string,
  data: { name?: string; description?: string }
) {
  const [row] = db.update(topic).set(data).where(eq(topic.id, id)).returning().all();
  revalidatePath("/");
  return row;
}

export async function deleteTopic(id: string) {
  db.delete(topic).where(eq(topic.id, id)).run();
  revalidatePath("/");
}
