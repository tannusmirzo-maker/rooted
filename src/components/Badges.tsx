"use client";

import { useState } from "react";
import { CircleQuestionMark } from "lucide-motion";
import {
  HEALTH_META,
  SURVIVAL_STATUS_META,
  type HealthClass,
  type SurvivalStatus,
} from "@/lib/constants";

/**
 * Geometric marker shape matching the map pins, so health is always readable
 * by shape + letter + text label (never color alone).
 */
export function HealthShape({
  health,
  size = 16,
}: {
  health: HealthClass;
  size?: number;
}) {
  const meta = HEALTH_META[health] ?? HEALTH_META.good;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      {health === "good" && (
        <circle cx="12" cy="12" r="10" fill={meta.color} stroke="#ffffff" strokeWidth="1.5" />
      )}
      {health === "fair" && (
        <rect x="3" y="3" width="18" height="18" rx="3" fill={meta.color} stroke="#ffffff" strokeWidth="1.5" />
      )}
      {health === "poor" && (
        <polygon points="12,2 22,12 12,22 2,12" fill={meta.color} stroke="#ffffff" strokeWidth="1.5" />
      )}
      {health === "critical" && (
        <polygon points="12,2 22,20 2,20" fill={meta.color} stroke="#ffffff" strokeWidth="1.5" />
      )}
      <text
        x="12"
        y={health === "critical" ? "17.5" : "16"}
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#ffffff"
        fontFamily="inherit"
      >
        {meta.code}
      </text>
    </svg>
  );
}

export function HealthBadge({ health }: { health: HealthClass }) {
  const meta = HEALTH_META[health] ?? HEALTH_META.good;
  return (
    <span
      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full py-0.5 pl-1.5 pr-2.5 text-[13px] font-medium"
      style={{ backgroundColor: meta.bgSoft, color: meta.textColor }}
    >
      <HealthShape health={health} size={15} />
      <span>{meta.label}</span>
    </span>
  );
}

export function StatusBadge({ status }: { status: SurvivalStatus }) {
  const meta = SURVIVAL_STATUS_META[status] ?? SURVIVAL_STATUS_META.unknown;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-medium ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

/**
 * Click/tap-friendly "how to measure" / term explanation tip.
 * Works cleanly on both desktop and phones (standing next to a tree!).
 */
export function Tip({ text, label = "How to measure" }: { text: string; label?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="inline-block align-middle">
      <button data-motion-icon-group
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ml-1.5 inline-flex items-center gap-1 rounded-full bg-fill px-2 py-0.5 text-[11px] font-semibold text-forest transition hover:bg-fill"
        aria-expanded={open}
        title={text}
      >
        <CircleQuestionMark className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>
      {open && (
        <span className="mt-1.5 block rounded-xl border border-forest/35 bg-fill px-3 py-2 text-xs font-normal leading-relaxed text-ink">
          {text}
        </span>
      )}
    </span>
  );
}
