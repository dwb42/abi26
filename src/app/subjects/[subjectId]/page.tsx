import { redirect, notFound } from "next/navigation";
import { getStudent, getSubjectDetail, getSubjectsForShell } from "@/lib/db/queries";
import { SubjectDetailPage } from "@/components/subject/SubjectDetailPage";

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const student = getStudent();
  if (!student) redirect("/onboarding");

  const { subjectId } = await params;
  const detail = getSubjectDetail(subjectId);
  if (!detail) notFound();

  const subjects = getSubjectsForShell();

  return <SubjectDetailPage detail={detail} subjects={subjects} />;
}
