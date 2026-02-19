import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SubmissionForm } from "@/components/SubmissionForm";
import Link from "next/link";

export default async function WorkspacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ claim?: string }>;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "STUDENT") {
    redirect("/login?callbackUrl=/projects");
  }

  const { id: projectId } = await params;
  const { claim: claimId } = await searchParams;

  if (!claimId) {
    redirect("/projects");
  }

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
  });
  if (!student) redirect("/dashboard");

  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: { project: { include: { company: true } } },
  });

  if (!claim || claim.projectId !== projectId || claim.studentId !== student.id) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="font-semibold text-lg tracking-tight">
          VANTAGE
        </Link>
        <Link href="/dashboard" className="text-zinc-400 hover:text-white text-sm">
          ← Dashboard
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">{claim.project.title}</h1>
          <p className="text-zinc-500 mt-1">{claim.project.company.name}</p>
          {claim.status === "SUBMITTED" && (
            <span className="inline-block mt-2 text-amber-400 text-sm font-medium">
              Awaiting company review
            </span>
          )}
        </div>

        <div className="space-y-8">
          <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <h2 className="font-semibold mb-4">Project brief</h2>
            <p className="text-zinc-400 whitespace-pre-wrap">{claim.project.description}</p>
          </section>

          <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <h2 className="font-semibold mb-2">Deliverables</h2>
            <p className="text-zinc-400 whitespace-pre-wrap">{claim.project.deliverables}</p>
          </section>

          <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <h2 className="font-semibold mb-2">Acceptance criteria</h2>
            <p className="text-zinc-400 whitespace-pre-wrap">{claim.project.acceptanceCriteria}</p>
          </section>

          {claim.status === "ACTIVE" && (
            <section>
              <h2 className="font-semibold mb-4">Submit your work</h2>
              <SubmissionForm claimId={claim.id} />
            </section>
          )}

          {claim.status === "SUBMITTED" && (
            <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
              <h2 className="font-semibold mb-4">Your submission</h2>
              <p className="text-zinc-400 whitespace-pre-wrap">{claim.processLog}</p>
              {claim.deliverableUrls && (
                <div className="mt-4">
                  <p className="text-sm text-zinc-500 mb-2">Deliverable links:</p>
                  <pre className="text-sm text-zinc-400 overflow-auto">
                    {claim.deliverableUrls}
                  </pre>
                </div>
              )}
            </section>
          )}

          {claim.status === "APPROVED" && (
            <section className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-6">
              <p className="font-medium text-emerald-400">✓ Verified</p>
              <p className="text-zinc-400 mt-2">This work has been approved and added to your verified proof of work.</p>
              {claim.feedback && (
                <p className="text-zinc-500 mt-4 text-sm">Feedback: {claim.feedback}</p>
              )}
            </section>
          )}

          {claim.status === "REJECTED" && (
            <section className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
              <p className="font-medium text-red-400">Not approved</p>
              {claim.feedback && (
                <p className="text-zinc-400 mt-2">{claim.feedback}</p>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
