import { redirect } from "next/navigation";
import { getStudent } from "@/lib/db/queries";
import { DashboardPage } from "@/components/dashboard/DashboardPage";

export default function Home() {
  const student = getStudent();

  if (!student) {
    redirect("/onboarding");
  }

  return <DashboardPage />;
}
