import { redirect } from "next/navigation";
import { getStudent, getSubjectsWithTopics } from "@/lib/db/queries";
import { SubjectsListPage } from "@/components/subject/SubjectsListPage";

export default function SubjectsPage() {
  const student = getStudent();
  if (!student) redirect("/onboarding");

  const subjects = [...getSubjectsWithTopics()];
  return <SubjectsListPage subjects={subjects} />;
}
