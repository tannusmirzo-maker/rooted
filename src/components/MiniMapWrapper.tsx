"use client";

import dynamic from "next/dynamic";
import type { HealthClass } from "@/lib/constants";

const MiniMap = dynamic(() => import("./MiniMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 w-full items-center justify-center rounded-xl border border-sand-dark bg-mint/40 text-xs text-muted">
      Loading location map…
    </div>
  ),
});

export function MiniMapWrapper(props: {
  latitude: number;
  longitude: number;
  health: HealthClass;
  treeCode: string;
}) {
  return <MiniMap {...props} />;
}
