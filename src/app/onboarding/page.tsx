import { getStudent } from "@/lib/db/queries";
import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export default function OnboardingPage() {
  const student = getStudent();
  if (student) redirect("/");

  return <OnboardingFlow />;
}
