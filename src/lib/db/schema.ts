import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";

export const student = sqliteTable("student", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const subject = sqliteTable("subject", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  studentId: text("student_id").notNull().references(() => student.id),
  name: text("name").notNull(),
  color: text("color").notNull(),
  examDate: text("exam_date").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const topic = sqliteTable("topic", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  subjectId: text("subject_id").notNull().references(() => subject.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const studyLog = sqliteTable("study_log", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  topicId: text("topic_id").notNull().references(() => topic.id, { onDelete: "cascade" }),
  date: text("date").notNull().$defaultFn(() => new Date().toISOString().split("T")[0]),
  minutesStudied: integer("minutes_studied").notNull().default(0),
  tasksCompleted: integer("tasks_completed").notNull().default(0),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

// Relations
export const studentRelations = relations(student, ({ many }) => ({
  subjects: many(subject),
}));

export const subjectRelations = relations(subject, ({ one, many }) => ({
  student: one(student, { fields: [subject.studentId], references: [student.id] }),
  topics: many(topic),
}));

export const topicRelations = relations(topic, ({ one, many }) => ({
  subject: one(subject, { fields: [topic.subjectId], references: [subject.id] }),
  studyLogs: many(studyLog),
}));

export const studyLogRelations = relations(studyLog, ({ one }) => ({
  topic: one(topic, { fields: [studyLog.topicId], references: [topic.id] }),
}));
