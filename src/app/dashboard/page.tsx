import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { StudentDashboard } from "@/components/StudentDashboard";
import { CompanyDashboard } from "@/components/CompanyDashboard";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  if (session.user.role === "STUDENT") {
    return <StudentDashboard />;
  }

  if (session.user.role === "COMPANY") {
    return <CompanyDashboard />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <p className="text-zinc-400">Admin dashboard coming soon.</p>
    </div>
  );
}
