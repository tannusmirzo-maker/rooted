import { NextRequest, NextResponse } from "next/server";
import { getTreeSnapshots } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const speciesIdParam = request.nextUrl.searchParams.get("speciesId");
  const statusParam = request.nextUrl.searchParams.get("status");

  // Explicitly omit author info on public endpoint!
  let trees = await getTreeSnapshots({ includeAuthor: false });

  if (speciesIdParam && speciesIdParam !== "all") {
    const id = Number.parseInt(speciesIdParam, 10);
    if (Number.isFinite(id)) {
      trees = trees.filter((t) => t.species.id === id);
    }
  }
  if (statusParam && statusParam !== "all") {
    trees = trees.filter((t) => t.latestUpdate.survivalStatus === statusParam);
  }

  return NextResponse.json(trees);
}
