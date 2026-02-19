import Link from "next/link";
import { LogoutButton } from "./LogoutButton";

export async function StudentDashboard() {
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
          <Link href="/projects" className="text-zinc-400 hover:text-white transition-colors">
            Browse projects
          </Link>
          <LogoutButton />
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <StudentDashboardContent />
      </main>
    </div>
  );
}

async function StudentDashboardContent() {
  // Fetch from API - in RSC we need cookies. Next.js extends fetch to forward cookies
  // when the request is to the same origin. But we need the request context.
  // Alternative: create a server action or use prisma directly. Let me use prisma.
  const { auth } = await import("@/lib/auth");
  const session = await auth();
  if (!session?.user?.id) return null;

  const { prisma } = await import("@/lib/db");
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      student: {
        include: {
          claims: {
            include: { project: { include: { company: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  if (!user?.student) {
    return (
      <div>
        <p className="text-zinc-400">Student profile not found.</p>
      </div>
    );
  }

  const verifiedBadges = user.student.claims.filter((c) => c.status === "APPROVED");
  const activeClaims = user.student.claims.filter(
    (c) => c.status === "ACTIVE" || c.status === "SUBMITTED"
  );

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {user.name ?? "Student"}</h1>
        <p className="text-zinc-400 mt-1">Your verified experience and active projects.</p>
      </div>

      {verifiedBadges.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-4">Verified proof of work</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {verifiedBadges.map((claim) => (
              <div
                key={claim.id}
                className="bg-zinc-900 border border-emerald-500/30 rounded-lg p-5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-emerald-400">
                      {claim.project.title}
                    </p>
                    <p className="text-sm text-zinc-500 mt-1">
                      {claim.project.company.name}
                    </p>
                    {claim.reviewedAt && (
                      <p className="text-xs text-zinc-600 mt-2">
                        Approved {new Date(claim.reviewedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <span className="text-xs font-medium bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded">
                    VERIFIED
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeClaims.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-4">Active projects</h2>
          <div className="space-y-4">
            {activeClaims.map((claim) => (
              <div
                key={claim.id}
                className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{claim.project.title}</p>
                  <p className="text-sm text-zinc-500">{claim.project.company.name}</p>
                  <span
                    className={`inline-block mt-2 text-xs font-medium px-2 py-1 rounded ${
                      claim.status === "SUBMITTED"
                        ? "bg-amber-500/20 text-amber-400"
                        : "bg-zinc-700 text-zinc-300"
                    }`}
                  >
                    {claim.status === "SUBMITTED" ? "Awaiting review" : "In progress"}
                  </span>
                </div>
                <Link
                  href={`/projects/${claim.projectId}/workspace?claim=${claim.id}`}
                  className="text-emerald-500 hover:text-emerald-400 font-medium text-sm"
                >
                  {claim.status === "SUBMITTED" ? "View submission" : "Open workspace"}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeClaims.length === 0 && verifiedBadges.length === 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-12 text-center">
          <p className="text-zinc-400 mb-4">You haven&apos;t claimed any projects yet.</p>
          <Link
            href="/projects"
            className="inline-block bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Browse projects
          </Link>
        </div>
      )}
    </div>
  );
}
