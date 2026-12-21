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
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-alert"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Trees
        </Link>
        <h1 className="heading">
          Register a tree
        </h1>
      </div>

      <TreePassportForm mode="create" species={species} />
    </div>
  );
}
