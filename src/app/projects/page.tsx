import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { ProjectBoard } from "@/components/ProjectBoard";

export default async function ProjectsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/projects");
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
      <main className="max-w-5xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-bold mb-8">Available projects</h1>
        <ProjectBoard />
      </main>
    </div>
  );
}
