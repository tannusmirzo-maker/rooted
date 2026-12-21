"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Printer } from "lucide-motion";

export interface TagTree {
  treeCode: string;
  commonName: string;
  scientificName: string;
  plantedYear: number;
}

/** Printable sheet with a QR tag for every registered tree (one click instead of one page per tree). */
export function QrTagSheet({ trees }: { trees: TagTree[] }) {
  const [codes, setCodes] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const out: Record<string, string> = {};
      for (const t of trees) {
        out[t.treeCode] = await QRCode.toDataURL(`${window.location.origin}/trees/${t.treeCode}`, {
          width: 220,
          margin: 1,
          color: { dark: "#1e4636", light: "#ffffff" },
        });
      }
      if (!cancelled) setCodes(out);
    })();
    return () => {
      cancelled = true;
    };
  }, [trees]);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-forest">Print QR tags</h1>
          <p className="mt-1 text-sm text-muted">
            {trees.length} tags, ready to print on weather-proof sticker paper. Each QR opens the
            tree&apos;s public passport, where anyone can also report a problem.
          </p>
        </div>
        <button data-motion-icon-group type="button" onClick={() => window.print()} className="btn-primary">
          <Printer className="h-5 w-5" aria-hidden="true" />
          Print all tags
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-3">
        {trees.map((t) => (
          <div
            key={t.treeCode}
            className="break-inside-avoid rounded-xl border-2 border-forest bg-white p-3 text-center"
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-terracotta">
              Rooted Tree Passport
            </p>
            {codes[t.treeCode] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={codes[t.treeCode]}
                alt={`QR code for ${t.treeCode}`}
                className="mx-auto my-2 h-32 w-32"
              />
            ) : (
              <div className="mx-auto my-2 h-32 w-32 animate-pulse rounded bg-mint" />
            )}
            <p className="font-serif text-sm font-extrabold text-forest">{t.treeCode}</p>
            <p className="text-xs font-bold text-ink">{t.commonName}</p>
            <p className="text-[10px] italic text-muted">
              {t.scientificName} · planted {t.plantedYear}
            </p>
            <p className="mt-1 text-[10px] text-muted">Scan to see its health or report a problem</p>
          </div>
        ))}
      </div>
    </div>
  );
}
