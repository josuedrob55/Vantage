import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { NewProjectForm } from "@/components/NewProjectForm";

export default async function NewProjectPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/projects/new");
  }
  if (session.user.role !== "COMPANY") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4 flex justify-between items-center">
        <a href="/dashboard" className="font-semibold text-lg tracking-tight">
          VANTAGE
        </a>
        <a href="/dashboard" className="text-zinc-400 hover:text-white transition-colors text-sm">
          ← Dashboard
        </a>
      </header>
      <main className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-bold mb-8">Post a project</h1>
        <NewProjectForm />
      </main>
    </div>
  );
}
