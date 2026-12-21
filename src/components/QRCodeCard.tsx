"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Printer, Sprout } from "lucide-motion";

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
  const [shareUrl, setShareUrl] = useState<string>(`/trees/${treeCode}`);

  useEffect(() => {
    const fullUrl = `${window.location.origin}/trees/${treeCode}`;
    setShareUrl(fullUrl);
    QRCode.toDataURL(fullUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: "#1e4636",
        light: "#fbf7f0",
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, [treeCode]);

  return (
    <div className="print-tag-only rounded-2xl border-2 border-forest bg-[#fbf7f0] p-5 text-center shadow-paper">
      <div className="mb-2 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest text-terracotta">
        <Sprout className="h-4 w-4" aria-hidden="true" />
        <span>Rooted Tree Passport</span>
      </div>
      <div className="font-serif text-2xl sm:text-3xl font-extrabold tracking-wide text-forest break-all">
        {treeCode}
      </div>
      <p className="mt-1 text-sm font-bold text-ink">{commonName}</p>
      <p className="text-xs italic text-muted">
        {scientificName} · Planted {plantedYear}
      </p>

      <div className="mx-auto my-4 flex h-44 w-44 items-center justify-center rounded-xl border border-sand-dark bg-[#fbf7f0] p-2">
        {qrDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrDataUrl}
            alt={`QR code linking to public passport page for tree ${treeCode}`}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-xs text-muted">Generating QR…</span>
        )}
      </div>

      <p className="text-[11px] text-muted break-all">{shareUrl}</p>
      <p className="mt-1 text-[11px] font-bold text-forest">
        Scan to view this tree&apos;s living record
      </p>

      <button data-motion-icon-group
        type="button"
        onClick={() => window.print()}
        className="no-print btn-secondary mt-4 w-full py-2.5 text-sm"
      >
        <Printer className="h-4 w-4" aria-hidden="true" />
        Print tree tag
      </button>
    </div>
  );
}
