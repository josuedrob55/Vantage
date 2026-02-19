import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ReviewForm } from "@/components/ReviewForm";
import Link from "next/link";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "COMPANY") {
    redirect("/login?callbackUrl=/dashboard");
  }

  const { id: claimId } = await params;

  const company = await prisma.company.findUnique({
    where: { userId: session.user.id },
  });
  if (!company) redirect("/dashboard");

  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: {
      project: true,
      student: true,
    },
  });

  if (!claim || claim.project.companyId !== company.id) {
    redirect("/dashboard");
  }

  if (claim.status !== "SUBMITTED") {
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
          <h1 className="text-2xl font-bold">Review submission</h1>
          <p className="text-zinc-500 mt-1">{claim.project.title}</p>
          <p className="text-zinc-500 text-sm">Submitted by {claim.student.name}</p>
        </div>

        <div className="space-y-8">
          <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <h2 className="font-semibold mb-4">Process log</h2>
            <p className="text-zinc-400 whitespace-pre-wrap">{claim.processLog}</p>
          </section>

          {claim.deliverableUrls && (
            <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
              <h2 className="font-semibold mb-4">Deliverables</h2>
              <pre className="text-zinc-400 text-sm overflow-auto">{claim.deliverableUrls}</pre>
            </section>
          )}

          <section>
            <h2 className="font-semibold mb-4">Your decision</h2>
            <ReviewForm claimId={claim.id} />
          </section>
        </div>
      </main>
    </div>
  );
}
