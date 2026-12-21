import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { REPORT_ISSUES } from "@/lib/reports";

export const dynamic = "force-dynamic";

const reportSchema = z.object({
  treeCode: z.string().trim().min(5).max(40),
  issue: z.enum(REPORT_ISSUES),
  note: z.string().trim().max(500).optional().default(""),
  contact: z.string().trim().max(120).optional().default(""),
});

// Simple anti-spam limit: at most 5 reports per visitor per hour.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const list = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_WINDOW) {
    recent.set(key, list);
    return true;
  }
  list.push(now);
  recent.set(key, list);
  if (recent.size > 5000) recent.clear();
  return false;
}

/**
 * POST /api/public/reports: anyone who scans a QR tag can report a problem.
 * No personal data is required; an optional contact is visible to admins only.
 */
export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Thanks, you've already sent several reports, please try again a bit later." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please choose what is wrong with the tree." }, { status: 400 });
  }

  const tree = await prisma.tree.findUnique({
    where: { treeCode: parsed.data.treeCode.toUpperCase() },
    select: { id: true },
  });
  if (!tree) {
    return NextResponse.json({ error: "Tree not found." }, { status: 404 });
  }

  await prisma.treeReport.create({
    data: {
      treeId: tree.id,
      issue: parsed.data.issue,
      note: parsed.data.note || null,
      contact: parsed.data.contact || null,
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
