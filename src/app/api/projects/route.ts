import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const projects = await prisma.project.findMany({
    where: { status: "OPEN" },
    include: {
      company: { include: { user: { select: { name: true } } } },
      _count: { select: { claims: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    projects.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      deliverables: p.deliverables,
      acceptanceCriteria: p.acceptanceCriteria,
      pay: Number(p.pay),
      deadline: p.deadline.toISOString(),
      slots: p.slots,
      slotsUsed: p._count.claims,
      companyName: p.company.user?.name ?? p.company.name,
    }))
  );
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "COMPANY") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const company = await prisma.company.findUnique({
      where: { userId: session.user.id },
    });
    if (!company) {
      return NextResponse.json({ error: "Company profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const { title, description, deliverables, acceptanceCriteria, pay, deadline, slots } = body;

    if (!title || !description || !deliverables || !acceptanceCriteria || pay == null || !deadline) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const project = await prisma.project.create({
      data: {
        companyId: company.id,
        title,
        description,
        deliverables,
        acceptanceCriteria,
        pay: Number(pay),
        deadline: new Date(deadline),
        slots: slots ?? 1,
      },
    });

    return NextResponse.json({
      id: project.id,
      title: project.title,
      status: project.status,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
