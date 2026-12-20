import { NextRequest, NextResponse } from "next/server";
import { requireApiCoordinator } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateAdminSchema } from "@/lib/validation";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { admin: currentAdmin, error } = await requireApiCoordinator();
  if (error) return error;

  const { id } = await context.params;
  const numericId = Number.parseInt(id, 10);
  if (!Number.isFinite(numericId)) {
    return NextResponse.json({ error: "Invalid admin ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid fields." },
      { status: 400 }
    );
  }

  if (numericId === currentAdmin.id && parsed.data.isActive === false) {
    return NextResponse.json(
      { error: "You cannot deactivate your own coordinator account while logged in." },
      { status: 400 }
    );
  }

  const target = await prisma.admin.findUnique({ where: { id: numericId } });
  if (!target) {
    return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const next = await tx.admin.update({
      where: { id: numericId },
      data: {
        ...(parsed.data.role !== undefined ? { role: parsed.data.role } : {}),
        ...(parsed.data.isActive !== undefined
          ? { isActive: parsed.data.isActive }
          : {}),
        ...(parsed.data.fullName !== undefined
          ? { fullName: parsed.data.fullName }
          : {}),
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

    // Immediately revoke all sessions if deactivated.
    if (parsed.data.isActive === false) {
      await tx.session.deleteMany({ where: { adminId: numericId } });
    }
    return next;
  });

  return NextResponse.json(updated);
}
