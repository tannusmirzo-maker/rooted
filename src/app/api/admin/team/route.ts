import { NextRequest, NextResponse } from "next/server";
import { hashPassword, requireApiCoordinator } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createAdminSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireApiCoordinator();
  if (error) return error;

  const admins = await prisma.admin.findMany({
    select: {
      id: true,
      adminCode: true,
      fullName: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      _count: { select: { updates: true, createdTrees: true } },
    },
    orderBy: { adminCode: "asc" },
  });

  return NextResponse.json(admins);
}

export async function POST(request: NextRequest) {
  const { error } = await requireApiCoordinator();
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check team member details." },
      { status: 400 }
    );
  }

  if (parsed.data.email) {
    const emailTaken = await prisma.admin.findUnique({
      where: { email: parsed.data.email },
    });
    if (emailTaken) {
      return NextResponse.json(
        { error: "That email address is already linked to another admin." },
        { status: 409 }
      );
    }
  }

  const passwordHash = await hashPassword(parsed.data.password);

  const created = await prisma.$transaction(async (tx) => {
    const existing = await tx.admin.findMany({ select: { adminCode: true } });
    let maxNum = 0;
    for (const row of existing) {
      const n = Number.parseInt(row.adminCode.replace(/^ADM-/, ""), 10);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
    const adminCode = `ADM-${String(maxNum + 1).padStart(4, "0")}`;

    return tx.admin.create({
      data: {
        adminCode,
        fullName: parsed.data.fullName,
        email: parsed.data.email || null,
        role: parsed.data.role,
        passwordHash,
        isActive: true,
      },
      select: {
        id: true,
        adminCode: true,
        fullName: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { updates: true, createdTrees: true } },
      },
    });
  });

  return NextResponse.json(created, { status: 201 });
}
