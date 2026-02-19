import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      student: {
        include: {
          claims: {
            where: { status: "APPROVED" },
            include: { project: { include: { company: true } } },
          },
        },
      },
      company: {
        include: {
          projects: {
            include: {
              claims: {
                include: { student: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const base = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };

  if (user.student) {
    return NextResponse.json({
      ...base,
      profile: {
        school: user.student.school,
        graduationYear: user.student.graduationYear,
        hoursPerWeek: user.student.hoursPerWeek,
      },
      verifiedBadges: user.student.claims.map((c) => ({
        id: c.id,
        projectTitle: c.project.title,
        companyName: c.project.company.name,
        approvedAt: c.reviewedAt?.toISOString(),
      })),
      myClaims: await prisma.claim.findMany({
        where: { studentId: user.student.id },
        include: { project: true },
        orderBy: { createdAt: "desc" },
      }),
    });
  }

  if (user.company) {
    return NextResponse.json({
      ...base,
      profile: { orgInfo: user.company.orgInfo },
      projects: user.company.projects,
      pendingReviews: await prisma.claim.findMany({
        where: {
          project: { companyId: user.company!.id },
          status: "SUBMITTED",
        },
        include: { student: true, project: true },
      }),
    });
  }

  return NextResponse.json(base);
}
