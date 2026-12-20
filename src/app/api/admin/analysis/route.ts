import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getAdminAnalysis } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const analysis = await getAdminAnalysis();
  return NextResponse.json(analysis);
}
