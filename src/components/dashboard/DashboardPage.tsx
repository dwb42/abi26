import { getDashboardData, getSubjectsForShell } from "@/lib/db/queries";
import { redirect } from "next/navigation";
import { DashboardClient } from "./DashboardClient";

export function DashboardPage() {
  const data = getDashboardData();
  if (!data) redirect("/onboarding");

  const subjects = getSubjectsForShell();

  return <DashboardClient data={data} subjects={subjects} />;
}
