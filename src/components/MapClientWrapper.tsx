"use client";

import dynamic from "next/dynamic";
import type { PublicMapTree, SpeciesOption } from "./PublicTreeMap";

const PublicTreeMap = dynamic(() => import("./PublicTreeMap"), {
  ssr: false,
  loading: () => (
    <div className="paper-card flex h-[480px] items-center justify-center text-muted">
      Loading Tashkent tree map…
    </div>
  ),
});

export function MapClientWrapper({
  trees,
  species,
}: {
  trees: PublicMapTree[];
  species: SpeciesOption[];
}) {
  return <PublicTreeMap trees={trees} species={species} />;
}
