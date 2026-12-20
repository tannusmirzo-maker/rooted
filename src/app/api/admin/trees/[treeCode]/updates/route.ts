import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseTreeFormData } from "@/lib/treeForm";
import { saveUploadedPhotos } from "@/lib/uploads";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ treeCode: string }> }
) {
  const { admin, error } = await requireApiAdmin();
  if (error) return error;

  const { treeCode } = await context.params;
  const tree = await prisma.tree.findUnique({
    where: { treeCode: treeCode.trim().toUpperCase() },
  });
  if (!tree) {
    return NextResponse.json({ error: "Tree not found." }, { status: 404 });
  }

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

  let savedPhotos = [];
  try {
    savedPhotos = await saveUploadedPhotos(parsed.files);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not save photo." },
      { status: 400 }
    );
  }

  const createdUpdate = await prisma.$transaction(async (tx) => {
    const update = await tx.treeUpdate.create({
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

    // Keep the tree's summary fields in sync with the newest update (treeCode stays immutable!).
    const latest = await tx.treeUpdate.findFirst({
      where: { treeId: tree.id },
      orderBy: [{ recordedAt: "desc" }, { id: "desc" }],
    });
    if (latest && latest.id === update.id) {
      await tx.tree.update({
        where: { id: tree.id },
        data: {
          speciesId: species.id,
          plantedAt: parsed.data.plantedAt,
          ...(parsed.data.parkZone ? { parkZone: parsed.data.parkZone } : {}),
        },
      });
    }

    return update;
  });

  return NextResponse.json(
    { ok: true, updateId: createdUpdate.id, treeCode: tree.treeCode },
    { status: 201 }
  );
}
