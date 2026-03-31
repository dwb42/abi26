import { redirect, notFound } from "next/navigation";
import { getStudent, getTopicDetail, getSubjectsForShell } from "@/lib/db/queries";
import { TopicDetailPage } from "@/components/topic/TopicDetailPage";

export default async function TopicPage({
  params,
}: {
  params: Promise<{ subjectId: string; topicId: string }>;
}) {
  const student = getStudent();
  if (!student) redirect("/onboarding");

  const { topicId } = await params;
  const detail = getTopicDetail(topicId);
  if (!detail) notFound();

  const subjects = getSubjectsForShell();

  return <TopicDetailPage detail={detail} subjects={subjects} />;
}
