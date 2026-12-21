"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Printer } from "lucide-motion";
import { Mark } from "./Mark";

interface QRCodeCardProps {
  treeCode: string;
  scientificName: string;
  commonName: string;
  plantedYear: number;
}

/**
 * Renders the permanent Tree Passport ID and a QR code linking to the tree's
 * public passport page (`/trees/[treeCode]`), ready to print as a field tag.
 */
export function QRCodeCard({
  treeCode,
  scientificName,
  commonName,
  plantedYear,
}: QRCodeCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    const fullUrl = `${window.location.origin}/trees/${treeCode}`;
    QRCode.toDataURL(fullUrl, {
      width: 480,
      margin: 0,
      color: {
        dark: "#0e2e1d",
        light: "#ffffff",
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [treeCode]);

  return (
    <div>
      <div className="print-tag-only relative rounded-3xl bg-surface p-6">
        <div className="flex items-center justify-between text-forest-dark">
          <span className="flex items-center gap-2 font-semibold">
            <Mark className="h-6 w-6" />
            Rooted
          </span>
          <span className="h-5 w-5 rounded-full bg-ground shadow-[inset_1px_2px_1px_rgb(14_46_29/0.25)]" aria-hidden="true" />
        </div>
        <div className="mx-auto mt-5 aspect-square w-full max-w-[220px]">
          {qrDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrDataUrl} alt={`QR code for ${treeCode}`} className="h-full w-full" />
          )}
        </div>
        <p className="mt-5 whitespace-nowrap text-center text-2xl font-semibold tabular-nums" style={{ letterSpacing: "-0.02em" }}>
          {treeCode}
        </p>
        <p className="text-center text-[15px] text-muted">
          {commonName}, planted {plantedYear}
        </p>
        <p className="text-center text-[15px] text-muted">{scientificName}</p>
      </div>
      <button data-motion-icon-group type="button" onClick={() => window.print()} className="no-print btn-secondary mt-3 w-full">
        <Printer className="h-[18px] w-[18px]" aria-hidden="true" />
        Print this tag
      </button>
    </div>
  );
}
