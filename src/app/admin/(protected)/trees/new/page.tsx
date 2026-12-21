import Link from "next/link";
import { ArrowLeft } from "lucide-motion";
import { prisma } from "@/lib/prisma";
import { TreePassportForm } from "@/components/TreePassportForm";

export const dynamic = "force-dynamic";

export default async function RegisterTreePage() {
  const species = await prisma.species.findMany({
    select: { id: true, code: true, scientificName: true, commonName: true },
    orderBy: { commonName: "asc" },
  });

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <Link data-motion-icon-group
          href="/admin/trees"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:text-terracotta"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Trees
        </Link>
        <h1 className="mt-2 text-3xl font-extrabold text-forest sm:text-4xl">
          Register a New Tree
        </h1>
        <p className="mt-1 text-sm text-muted">
          Saves the tree, assigns a unique permanent passport ID (SPECIES-YEAR-NUMBER), and records its first check-up.
        </p>
      </div>

      <TreePassportForm mode="create" species={species} />
    </div>
  );
}
