import { prisma } from "@/lib/prisma";
import { QrTagSheet } from "@/components/QrTagSheet";

export const dynamic = "force-dynamic";

export default async function QrTagsPage() {
  const trees = await prisma.tree.findMany({
    orderBy: { treeCode: "asc" },
    select: {
      treeCode: true,
      plantedAt: true,
      species: { select: { commonName: true, scientificName: true } },
    },
  });

  return (
    <QrTagSheet
      trees={trees.map((t) => ({
        treeCode: t.treeCode,
        commonName: t.species.commonName,
        scientificName: t.species.scientificName,
        plantedYear: t.plantedAt.getUTCFullYear(),
      }))}
    />
  );
}
