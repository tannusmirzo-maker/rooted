"use client";

import dynamic from "next/dynamic";
import type { PublicMapTree, SpeciesOption } from "./PublicTreeMap";

const PublicTreeMap = dynamic(() => import("./PublicTreeMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[100svh] items-center justify-center bg-fill text-muted">Loading the map…</div>
  ),
});

export function MapClientWrapper(props: {
  trees: PublicMapTree[];
  species: SpeciesOption[];
  initialSpecies?: string;
}) {
  return <PublicTreeMap {...props} />;
}
