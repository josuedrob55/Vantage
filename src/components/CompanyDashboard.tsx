import Link from "next/link";
import { LogoutButton } from "./LogoutButton";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function CompanyDashboard() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      company: {
        include: {
          projects: {
            include: {
              _count: { select: { claims: true } },
            },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  if (!user?.company) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
        <p className="text-zinc-400">Company profile not found.</p>
      </div>
    );
  }

  const pendingReviews = await prisma.claim.findMany({
    where: {
      project: { companyId: user.company.id },
      status: "SUBMITTED",
    },
    include: { student: true, project: true },
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="font-semibold text-lg tracking-tight">
          VANTAGE
        </Link>
        <nav className="flex gap-6 items-center">
          <Link href="/dashboard" className="text-emerald-500 font-medium">
            Dashboard
          </Link>
          <Link href="/projects/new" className="text-zinc-400 hover:text-white transition-colors">
            Post project
          </Link>
          <LogoutButton />
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        <div>
          <h1 className="text-2xl font-bold">Welcome, {user.name ?? "Company"}</h1>
          <p className="text-zinc-400 mt-1">Manage your projects and review submissions.</p>
        </div>

        {pendingReviews.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-4">Pending reviews</h2>
            <div className="space-y-4">
              {pendingReviews.map((claim) => (
                <div
                  key={claim.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">{claim.project.title}</p>
                    <p className="text-sm text-zinc-500">
                      Submitted by {claim.student.name}
                    </p>
                  </div>
                  <Link
                    href={`/claims/${claim.id}/review`}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm"
                  >
                    Review
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-lg font-semibold mb-4">Your projects</h2>
          {user.company.projects.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
              <p className="text-zinc-400 mb-4">You haven&apos;t posted any projects yet.</p>
              <Link
                href="/projects/new"
                className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                Post a project
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {user.company.projects.map((project) => (
                <div
                  key={project.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg p-5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{project.title}</p>
                      <p className="text-sm text-zinc-500 mt-1">
                        {project._count.claims} / {project.slots} claimed
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded ${
                        project.status === "OPEN"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-zinc-700 text-zinc-400"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
