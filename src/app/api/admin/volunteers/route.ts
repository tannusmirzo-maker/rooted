import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const status = request.nextUrl.searchParams.get("status");
  const applications = await prisma.volunteerApplication.findMany({
    where: status && status !== "all" ? { status } : undefined,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(applications);
}
