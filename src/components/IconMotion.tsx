"use client";

import { MotionIconConfig } from "lucide-motion";

/**
 * Icons redraw when the button or link around them is hovered. Mark that
 * element with `data-motion-icon-group`; icons outside one stay still.
 */
export default function IconMotion({ children }: { children: React.ReactNode }) {
  return (
    <MotionIconConfig trigger="parent-hover" mode="draw" duration={0.4} stagger={0.06}>
      {children}
    </MotionIconConfig>
  );
}
