import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createSession,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter your admin ID and password." },
      { status: 400 }
    );
  }

  const admin = await prisma.admin.findUnique({
    where: { adminCode: parsed.data.adminCode },
  });

  // Return the same generic message whether ID is missing, inactive, or password fails.
  if (!admin || !admin.isActive) {
    return NextResponse.json(
      { error: "Incorrect admin ID or password." },
      { status: 401 }
    );
  }

  const passwordValid = await verifyPassword(
    parsed.data.password,
    admin.passwordHash
  );
  if (!passwordValid) {
    return NextResponse.json(
      { error: "Incorrect admin ID or password." },
      { status: 401 }
    );
  }

  const { token, expiresAt } = await createSession(admin.id);
  await setSessionCookie(token, expiresAt);

  return NextResponse.json({
    admin: {
      id: admin.id,
      adminCode: admin.adminCode,
      fullName: admin.fullName,
      role: admin.role,
    },
  });
}
