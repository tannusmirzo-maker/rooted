import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ treeCode: string }> }
) {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const { treeCode } = await context.params;
  const tree = await prisma.tree.findUnique({
    where: { treeCode: treeCode.trim().toUpperCase() },
    include: {
      species: true,
      createdBy: { select: { fullName: true, adminCode: true } },
      updates: {
        orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
        include: {
          species: true,
          author: { select: { fullName: true, adminCode: true, role: true } },
          photos: { orderBy: { id: "asc" } },
        },
      },
    },
  });

  if (!tree) {
    return NextResponse.json({ error: "Tree not found." }, { status: 404 });
  }

  return NextResponse.json({
    ...tree,
    latestUpdate: tree.updates[0] ?? null,
  });
}
