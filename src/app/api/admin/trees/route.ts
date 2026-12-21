import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { parseTreeFormData } from "@/lib/treeForm";
import { generateNextTreeCode } from "@/lib/treeId";
import { saveUploadedPhotos } from "@/lib/uploads";
import { DUPLICATE_RADIUS_M, distanceMeters } from "@/lib/geo";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const speciesId = request.nextUrl.searchParams.get("speciesId");
  const status = request.nextUrl.searchParams.get("status");
  const health = request.nextUrl.searchParams.get("health");
  const attention = request.nextUrl.searchParams.get("attention");

  let trees = await getTreeSnapshots({ includeAuthor: true });

  if (q) {
    trees = trees.filter(
      (t) =>
        t.treeCode.toLowerCase().includes(q) ||
        t.species.commonName.toLowerCase().includes(q) ||
        t.species.scientificName.toLowerCase().includes(q) ||
        (t.parkZone ?? "").toLowerCase().includes(q) ||
        t.latestUpdate.areaDescription.toLowerCase().includes(q)
    );
  }
  if (speciesId && speciesId !== "all") {
    const id = Number.parseInt(speciesId, 10);
    if (Number.isFinite(id)) trees = trees.filter((t) => t.species.id === id);
  }
  if (status && status !== "all") {
    trees = trees.filter((t) => t.latestUpdate.survivalStatus === status);
  }
  if (health && health !== "all") {
    trees = trees.filter((t) => t.latestUpdate.overallHealth === health);
  }
  if (attention === "true") {
    trees = trees.filter((t) => t.needsAttention);
  }

  return NextResponse.json(trees);
}

export async function POST(request: NextRequest) {
  const { admin, error } = await requireApiAdmin();
  if (error) return error;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const parsed = parseTreeFormData(formData);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error, issues: parsed.issues },
      { status: 400 }
    );
  }

  const species = await prisma.species.findUnique({
    where: { id: parsed.data.speciesId },
  });
  if (!species) {
    return NextResponse.json(
      { error: "Selected species does not exist." },
      { status: 400 }
    );
  }

  // Automatic server-side duplicate guard: the same tree must not get two passports.
  if (formData.get("confirmNotDuplicate") !== "true") {
    const existing = await getTreeSnapshots({ includeAuthor: false });
    const twin = existing.find(
      (t) =>
        distanceMeters(
          parsed.data.latitude,
          parsed.data.longitude,
          t.latestUpdate.latitude,
          t.latestUpdate.longitude
        ) <= DUPLICATE_RADIUS_M
    );
    if (twin) {
      return NextResponse.json(
        {
          error: `Tree ${twin.treeCode} is already registered within ${DUPLICATE_RADIUS_M} m of this point, so add a check-up to it or confirm this is a different tree.`,
          duplicateOf: twin.treeCode,
        },
        { status: 409 }
      );
    }
  }

  let savedPhotos = [];
  try {
    savedPhotos = await saveUploadedPhotos(parsed.files);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save photo." },
      { status: 400 }
    );
  }

  // Generate the never-reused tree passport ID and save Tree + first TreeUpdate atomically.
  const created = await prisma.$transaction(async (tx) => {
    const treeCode = await generateNextTreeCode(
      tx,
      species.code,
      parsed.data.plantedAt
    );

    const tree = await tx.tree.create({
      data: {
        treeCode,
        speciesId: species.id,
        plantedAt: parsed.data.plantedAt,
        parkZone: parsed.data.parkZone || null,
        createdById: admin.id,
      },
    });

    await tx.treeUpdate.create({
      data: {
        treeId: tree.id,
        authorId: admin.id,
        recordedAt: parsed.data.recordedAt,
        speciesId: species.id,
        survivalStatus: parsed.data.survivalStatus,
        plantedAt: parsed.data.plantedAt,
        ageYears: parsed.data.ageYears,
        heightM: parsed.data.heightM,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        areaDescription: parsed.data.areaDescription,
        plantingMethod: parsed.data.plantingMethod,
        irrigationMethod: parsed.data.irrigationMethod,
        crownHeightM: parsed.data.crownHeightM,
        crownWidthM: parsed.data.crownWidthM,
        trunkCircumferenceCm: parsed.data.trunkCircumferenceCm,
        leafCondition: parsed.data.leafCondition,
        diseaseOrPests: parsed.data.diseaseOrPests,
        diseaseOrPestsNote: parsed.data.diseaseOrPestsNote || null,
        visibleDamage: parsed.data.visibleDamage,
        visibleDamageNote: parsed.data.visibleDamageNote || null,
        dieback: parsed.data.dieback,
        soilCondition: parsed.data.soilCondition,
        waterStress: parsed.data.waterStress,
        waterStressNote: parsed.data.waterStressNote || null,
        suggestedHealth: parsed.data.suggestedHealth,
        overallHealth: parsed.data.overallHealth,
        notes: parsed.data.notes || null,
        photos:
          savedPhotos.length > 0
            ? {
                create: savedPhotos.map((p) => ({
                  url: p.url,
                  storageName: p.storageName,
                  caption: p.caption,
                  mimeType: p.mimeType,
                  sizeBytes: p.sizeBytes,
                  isDemo: false,
                })),
              }
            : undefined,
      },
    });

    return tree;
  });

  return NextResponse.json(
    { ok: true, treeCode: created.treeCode, id: created.id },
    { status: 201 }
  );
}
