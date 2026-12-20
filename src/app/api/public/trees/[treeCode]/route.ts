import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ treeCode: string }> }
) {
  const { treeCode } = await context.params;
  const normalizedCode = treeCode.trim().toUpperCase();

  const tree = await prisma.tree.findUnique({
    where: { treeCode: normalizedCode },
    include: {
      species: {
        select: {
          id: true,
          code: true,
          scientificName: true,
          commonName: true,
          localName: true,
          description: true,
        },
      },
      // IMPORTANT: Never select author details or admin records on public endpoints.
      updates: {
        orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          recordedAt: true,
          survivalStatus: true,
          plantedAt: true,
          ageYears: true,
          heightM: true,
          latitude: true,
          longitude: true,
          areaDescription: true,
          plantingMethod: true,
          irrigationMethod: true,
          crownHeightM: true,
          crownWidthM: true,
          trunkCircumferenceCm: true,
          leafCondition: true,
          diseaseOrPests: true,
          diseaseOrPestsNote: true,
          visibleDamage: true,
          visibleDamageNote: true,
          dieback: true,
          soilCondition: true,
          waterStress: true,
          waterStressNote: true,
          suggestedHealth: true,
          overallHealth: true,
          notes: true,
          species: {
            select: {
              id: true,
              code: true,
              scientificName: true,
              commonName: true,
              localName: true,
            },
          },
          photos: {
            orderBy: { id: "asc" },
            select: {
              id: true,
              url: true,
              caption: true,
              isDemo: true,
            },
          },
        },
      },
    },
  });

  if (!tree) {
    return NextResponse.json({ error: "Tree passport not found." }, { status: 404 });
  }

  return NextResponse.json({
    id: tree.id,
    treeCode: tree.treeCode,
    parkZone: tree.parkZone,
    plantedAt: tree.plantedAt,
    species: tree.species,
    latestUpdate: tree.updates[0] ?? null,
    updates: tree.updates,
  });
}
