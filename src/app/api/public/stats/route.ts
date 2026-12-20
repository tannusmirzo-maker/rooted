import { NextResponse } from "next/server";
import { getPublicStatsAndProgress } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getPublicStatsAndProgress();
  return NextResponse.json(data);
}
