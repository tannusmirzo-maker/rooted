import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const species = await prisma.species.findMany({
    select: {
      id: true,
      code: true,
      scientificName: true,
      commonName: true,
      localName: true,
      description: true,
    },
    orderBy: { commonName: "asc" },
  });
  return NextResponse.json(species);
}
