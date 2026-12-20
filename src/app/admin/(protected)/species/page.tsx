import { prisma } from "@/lib/prisma";
import { SpeciesClient } from "@/components/SpeciesClient";

export const dynamic = "force-dynamic";

export default async function AdminSpeciesPage() {
  const list = await prisma.species.findMany({
    orderBy: { commonName: "asc" },
    include: { _count: { select: { trees: true } } },
  });

  return (
    <SpeciesClient
      initialSpecies={list.map((sp) => ({
        id: sp.id,
        code: sp.code,
        scientificName: sp.scientificName,
        commonName: sp.commonName,
        localName: sp.localName,
        description: sp.description,
        treeCount: sp._count.trees,
      }))}
    />
  );
}
