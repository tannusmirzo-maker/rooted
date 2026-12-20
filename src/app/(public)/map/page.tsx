import { siteContent } from "@/content/siteContent";
import { getTreeSnapshots } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { MapClientWrapper } from "@/components/MapClientWrapper";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  const [snapshots, species] = await Promise.all([
    getTreeSnapshots({ includeAuthor: false }),
    prisma.species.findMany({
      select: {
        id: true,
        code: true,
        scientificName: true,
        commonName: true,
      },
      orderBy: { commonName: "asc" },
    }),
  ]);

  const mapTrees = snapshots.map((t) => ({
    id: t.id,
    treeCode: t.treeCode,
    parkZone: t.parkZone,
    species: t.species,
    latestUpdate: {
      recordedAt: t.latestUpdate.recordedAt.toISOString(),
      survivalStatus: t.latestUpdate.survivalStatus,
      overallHealth: t.latestUpdate.overallHealth,
      heightM: t.latestUpdate.heightM,
      latitude: t.latestUpdate.latitude,
      longitude: t.latestUpdate.longitude,
      photoUrl: t.latestUpdate.photoUrl,
    },
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-extrabold text-forest">
          {siteContent.map.pageTitle}
        </h1>
        <p className="mt-2 text-base text-muted leading-relaxed">
          {siteContent.map.intro}
        </p>
      </header>

      <MapClientWrapper trees={mapTrees} species={species} />
    </div>
  );
}
