import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/db";
import { Role } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, name, role, ...profile } = body;

    if (!email || !password || !name || !role) {
      return NextResponse.json(
        { error: "Missing required fields: email, password, name, role" },
        { status: 400 }
      );
    }

    if (!["STUDENT", "COMPANY"].includes(role)) {
      return NextResponse.json({ error: "Role must be STUDENT or COMPANY" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = await hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
        role: role as Role,
      },
    });

    if (role === "STUDENT") {
      await prisma.student.create({
        data: {
          userId: user.id,
          name,
          school: profile.school ?? null,
          graduationYear: profile.graduationYear ?? null,
          hoursPerWeek: profile.hoursPerWeek ?? null,
        },
      });
    } else {
      await prisma.company.create({
        data: {
          userId: user.id,
          name,
          orgInfo: profile.orgInfo ?? null,
        },
      });
    }

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
