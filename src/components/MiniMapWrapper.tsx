"use client";

import dynamic from "next/dynamic";
import type { HealthClass } from "@/lib/constants";

const MiniMap = dynamic(() => import("./MiniMap"), {
  ssr: false,
  loading: () => (
    <div className="h-56 w-full bg-fill" />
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
