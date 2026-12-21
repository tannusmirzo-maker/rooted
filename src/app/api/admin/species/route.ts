import { NextRequest, NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { speciesSchema } from "@/lib/validation";
import { buildSpeciesCode } from "@/lib/treeId";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const list = await prisma.species.findMany({
    orderBy: { commonName: "asc" },
    include: { _count: { select: { trees: true } } },
  });
  return NextResponse.json(list);
}

export async function POST(request: NextRequest) {
  const { error } = await requireApiAdmin();
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = speciesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check species details." },
      { status: 400 }
    );
  }

  const code = parsed.data.code ?? buildSpeciesCode(parsed.data.scientificName);

  const duplicate = await prisma.species.findFirst({
    where: {
      OR: [
        { code },
        { scientificName: parsed.data.scientificName },
      ],
    },
  });
  if (duplicate) {
    return NextResponse.json(
      {
        error:
          duplicate.code === code
            ? `Species code "${code}" is already used by ${duplicate.scientificName}, choose a different 6-letter code.`
            : `"${parsed.data.scientificName}" is already in the species list.`,
      },
      { status: 409 }
    );
  }

  const created = await prisma.species.create({
    data: {
      code,
      scientificName: parsed.data.scientificName,
      commonName: parsed.data.commonName,
      localName: parsed.data.localName || null,
      description: parsed.data.description || null,
    },
  });

  return NextResponse.json(created, { status: 201 });
}
