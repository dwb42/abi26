import { db } from "./index";
import { student, subject, topic, studyLog } from "./schema";
import { eq } from "drizzle-orm";
import { calculateStreak } from "@/lib/utils/streak";
import { daysUntil, getLast7Days, todayISO } from "@/lib/utils/dates";

export interface SubjectForShell {
  id: string;
  name: string;
  color: string;
  topics: { id: string; name: string }[];
}

export function getStudent() {
  const rows = db.select().from(student).limit(1).all();
  return rows[0] || null;
}

export function getSubjectsForShell(): SubjectForShell[] {
  return db.query.subject.findMany({
    with: {
      topics: {
        orderBy: (t, { asc }) => [asc(t.sortOrder)],
        columns: { id: true, name: true },
      },
    },
    orderBy: (s, { asc }) => [asc(s.sortOrder)],
    columns: { id: true, name: true, color: true },
  }).sync();
}

export function getSubjectsWithTopics() {
  return db.query.subject.findMany({
    with: {
      topics: {
        orderBy: (t, { asc }) => [asc(t.sortOrder)],
      },
    },
    orderBy: (s, { asc }) => [asc(s.sortOrder)],
  }).sync();
}

export function getDashboardData() {
  const s = getStudent();
  if (!s) return null;

  const subjects = db.query.subject.findMany({
    where: eq(subject.studentId, s.id),
    with: {
      topics: {
        with: {
          studyLogs: true,
        },
        orderBy: (t, { asc }) => [asc(t.sortOrder)],
      },
    },
    orderBy: (sub, { asc }) => [asc(sub.sortOrder)],
  }).sync();

  const today = todayISO();
  const last7 = getLast7Days();

  const subjectData = subjects.map((sub) => {
    let totalMinutes = 0;
    let totalTasks = 0;
    let todayMinutes = 0;
    let todayTasks = 0;

    sub.topics.forEach((t) => {
      t.studyLogs.forEach((log) => {
        totalMinutes += log.minutesStudied;
        totalTasks += log.tasksCompleted;
        if (log.date === today) {
          todayMinutes += log.minutesStudied;
          todayTasks += log.tasksCompleted;
        }
      });
    });

    return {
      id: sub.id,
      name: sub.name,
      color: sub.color,
      examDate: sub.examDate,
      daysUntilExam: daysUntil(sub.examDate),
      totalMinutes,
      totalTasks,
      todayMinutes,
      todayTasks,
      topicCount: sub.topics.length,
    };
  });

  const allStudyDates: string[] = [];
  subjects.forEach((sub) =>
    sub.topics.forEach((t) =>
      t.studyLogs.forEach((log) => allStudyDates.push(log.date))
    )
  );

  const streak = calculateStreak(allStudyDates);

  const weekActivity = last7.map((date) => {
    let totalMinutes = 0;
    subjects.forEach((sub) =>
      sub.topics.forEach((t) =>
        t.studyLogs
          .filter((log) => log.date === date)
          .forEach((log) => {
            totalMinutes += log.minutesStudied;
          })
      )
    );
    return { date, totalMinutes };
  });

  const todayTotalMinutes = subjectData.reduce((sum, s) => sum + s.todayMinutes, 0);
  const todayTotalTasks = subjectData.reduce((sum, s) => sum + s.todayTasks, 0);

  return {
    studentName: s.name,
    subjects: subjectData,
    today: {
      totalMinutes: todayTotalMinutes,
      totalTasks: todayTotalTasks,
    },
    streak,
    weekActivity,
  };
}

export function getSubjectDetail(subjectId: string) {
  const sub = db.query.subject.findFirst({
    where: eq(subject.id, subjectId),
    with: {
      topics: {
        with: {
          studyLogs: true,
        },
        orderBy: (t, { asc }) => [asc(t.sortOrder)],
      },
    },
  }).sync();

  if (!sub) return null;

  const topics = sub.topics.map((t) => {
    const totalMinutes = t.studyLogs.reduce((sum, l) => sum + l.minutesStudied, 0);
    const totalTasks = t.studyLogs.reduce((sum, l) => sum + l.tasksCompleted, 0);
    const lastLog = [...t.studyLogs].sort((a, b) => b.date.localeCompare(a.date))[0];

    return {
      id: t.id,
      name: t.name,
      description: t.description,
      sortOrder: t.sortOrder,
      totalMinutes,
      totalTasks,
      lastStudied: lastLog?.date || null,
    };
  });

  const totalMinutes = topics.reduce((sum, t) => sum + t.totalMinutes, 0);
  const totalTasks = topics.reduce((sum, t) => sum + t.totalTasks, 0);

  return {
    id: sub.id,
    name: sub.name,
    color: sub.color,
    examDate: sub.examDate,
    daysUntilExam: daysUntil(sub.examDate),
    totalMinutes,
    totalTasks,
    topics,
  };
}

export function getTopicDetail(topicId: string) {
  const t = db.query.topic.findFirst({
    where: eq(topic.id, topicId),
    with: {
      studyLogs: {
        orderBy: (l, { desc }) => [desc(l.date), desc(l.createdAt)],
        limit: 20,
      },
      subject: true,
    },
  }).sync();

  if (!t) return null;

  const allLogs = db
    .select()
    .from(studyLog)
    .where(eq(studyLog.topicId, topicId))
    .all();

  const totalMinutes = allLogs.reduce((sum, l) => sum + l.minutesStudied, 0);
  const totalTasks = allLogs.reduce((sum, l) => sum + l.tasksCompleted, 0);

  const last7 = getLast7Days();
  const weekActivity = last7.map((date) => ({
    date,
    minutes: allLogs.filter((l) => l.date === date).reduce((sum, l) => sum + l.minutesStudied, 0),
  }));

  return {
    id: t.id,
    name: t.name,
    description: t.description,
    subjectId: t.subjectId,
    subjectName: t.subject.name,
    subjectColor: t.subject.color,
    totalMinutes,
    totalTasks,
    recentLogs: t.studyLogs,
    weekActivity,
  };
}
