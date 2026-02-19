import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId } = await params;

  const student = await prisma.student.findUnique({
    where: { userId: session.user.id },
  });
  if (!student) {
    return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { _count: { select: { claims: true } } },
  });

  if (!project || project.status !== "OPEN") {
    return NextResponse.json({ error: "Project not available" }, { status: 404 });
  }

  if (project._count.claims >= project.slots) {
    return NextResponse.json({ error: "Project is full" }, { status: 409 });
  }

  const existing = await prisma.claim.findFirst({
    where: { projectId, studentId: student.id },
  });
  if (existing) {
    return NextResponse.json({ error: "Already claimed" }, { status: 409 });
  }

  const claim = await prisma.claim.create({
    data: {
      projectId,
      studentId: student.id,
      status: "ACTIVE",
    },
    include: { project: true },
  });

  return NextResponse.json({
    id: claim.id,
    projectId: claim.projectId,
    status: claim.status,
    projectTitle: claim.project.title,
  });
}
