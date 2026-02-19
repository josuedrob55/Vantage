import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: claimId } = await params;

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
  });
  if (!student) {
    return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
  }

  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: { project: true },
  });

  if (!claim || claim.studentId !== student.id) {
    return NextResponse.json({ error: "Claim not found" }, { status: 404 });
  }

  if (claim.status !== "ACTIVE") {
    return NextResponse.json({ error: "Claim already submitted" }, { status: 400 });
  }

  const body = await req.json();
  const { processLog, deliverableUrls } = body;

  if (!processLog || typeof processLog !== "string") {
    return NextResponse.json(
      { error: "Process log is required" },
      { status: 400 }
    );
  }

  const updated = await prisma.claim.update({
    where: { id: claimId },
    data: {
      status: "SUBMITTED",
      processLog,
      deliverableUrls: deliverableUrls ? JSON.stringify(deliverableUrls) : null,
      submittedAt: new Date(),
    },
  });

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    submittedAt: updated.submittedAt?.toISOString(),
  });
}
