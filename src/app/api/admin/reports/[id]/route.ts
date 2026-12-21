import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** PATCH /api/admin/reports/:id  { status: "open" | "resolved" } */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const { id } = await params;
  const reportId = Number.parseInt(id, 10);
  if (!Number.isFinite(reportId)) {
    return NextResponse.json({ error: "Invalid report id." }, { status: 400 });
  }

  let status: string | undefined;
  try {
    status = ((await request.json()) as { status?: string }).status;
  } catch {
    status = undefined;
  }
  if (status !== "open" && status !== "resolved") {
    return NextResponse.json({ error: "Status must be open or resolved." }, { status: 400 });
  }

  const updated = await prisma.treeReport.update({
    where: { id: reportId },
    data: { status, resolvedAt: status === "resolved" ? new Date() : null },
    select: { id: true, status: true },
  });
  return NextResponse.json(updated);
}
