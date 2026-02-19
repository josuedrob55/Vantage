import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "COMPANY") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: claimId } = await params;

  const company = await prisma.company.findUnique({
    where: { userId: session.user.id },
  });
  if (!company) {
    return NextResponse.json({ error: "Company profile not found" }, { status: 404 });
  }

  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: { project: true },
  });

  if (!claim || claim.project.companyId !== company.id) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  if (claim.status !== "SUBMITTED") {
    return NextResponse.json({ error: "Claim not awaiting review" }, { status: 400 });
  }

  const body = await req.json();
  const { action, feedback } = body; // action: "approve" | "reject"

  if (!["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const status = action === "approve" ? "APPROVED" : "REJECTED";

  const updated = await prisma.claim.update({
    where: { id: claimId },
    data: {
      status,
      feedback: feedback ?? null,
      reviewedAt: new Date(),
    },
    include: { student: true, project: true },
  });

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    reviewedAt: updated.reviewedAt?.toISOString(),
    // Approved = verified badge (we query claims where status=APPROVED for badges)
  });
}
