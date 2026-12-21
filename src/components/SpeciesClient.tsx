"use client";

import { useState, type FormEvent } from "react";
import { Leaf, Plus } from "lucide-motion";
import { buildSpeciesCode } from "@/lib/treeId";

export interface SpeciesRow {
  id: number;
  code: string;
  scientificName: string;
  commonName: string;
  localName: string | null;
  description: string | null;
  treeCount: number;
}

export function SpeciesClient({ initialSpecies }: { initialSpecies: SpeciesRow[] }) {
  const [list, setList] = useState<SpeciesRow[]>(initialSpecies);
  const [scientificName, setScientificName] = useState("");
  const [commonName, setCommonName] = useState("");
  const [localName, setLocalName] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const previewCode =
    customCode.trim().toUpperCase() ||
    (scientificName.trim() ? buildSpeciesCode(scientificName) : "GENSPC");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/species", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scientificName,
          commonName,
          localName,
          code: customCode.trim() ? customCode.trim().toUpperCase() : undefined,
          description,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Could not add species.");
        return;
      }
      setList((prev) =>
        [...prev, { ...json, treeCount: 0 }].sort((a, b) =>
          a.commonName.localeCompare(b.commonName)
        )
      );
      setScientificName("");
      setCommonName("");
      setLocalName("");
      setCustomCode("");
      setDescription("");
      setSuccess(`Added ${json.commonName} with ID prefix ${json.code}.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-extrabold text-forest sm:text-4xl">
          Tree Species List
        </h1>
        <p className="mt-1 text-sm text-muted">
          The 6-letter species code comes from the first 3 letters of the genus + first 3 letters of the species.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form onSubmit={handleSubmit} className="paper-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-xl font-bold text-forest">
              <Plus className="h-5 w-5 text-terracotta" aria-hidden="true" />
              Add new species
            </h2>

            {error && (
              <div className="rounded-xl border border-terracotta bg-[#f7e6de] px-3 py-2 text-xs font-bold text-terracotta-dark">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-xl border border-teal/40 bg-mint px-3 py-2 text-xs font-bold text-forest">
                {success}
              </div>
            )}

            <div>
              <label htmlFor="sp-sci" className="field-label">
                Scientific name (Genus species) *
              </label>
              <input
                id="sp-sci"
                type="text"
                required
                value={scientificName}
                onChange={(e) => setScientificName(e.target.value)}
                placeholder="e.g. Quercus robur"
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="sp-common" className="field-label">
                Common name *
              </label>
              <input
                id="sp-common"
                type="text"
                required
                value={commonName}
                onChange={(e) => setCommonName(e.target.value)}
                placeholder="e.g. English oak"
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="sp-local" className="field-label">
                Local name (optional)
              </label>
              <input
                id="sp-local"
                type="text"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                placeholder="e.g. Eman"
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="sp-code" className="field-label">
                6-letter code <span className="font-normal text-muted">(auto: {previewCode})</span>
              </label>
              <input
                id="sp-code"
                type="text"
                maxLength={6}
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                placeholder={previewCode}
                className="field-input uppercase"
              />
            </div>

            <div>
              <label htmlFor="sp-desc" className="field-label">
                Short note (optional)
              </label>
              <textarea
                id="sp-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Shade traits, drought tolerance, native status..."
                className="field-input text-sm"
              />
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full py-2.5 text-sm">
              {saving ? "Adding…" : `Add species (${previewCode})`}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {list.map((sp) => (
            <div key={sp.id} className="paper-card p-5 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-forest px-2.5 py-0.5 font-mono text-xs font-bold text-cream">
                    <Leaf className="h-3 w-3" aria-hidden="true" />
                    {sp.code}
                  </span>
                  <h3 className="text-lg font-bold text-forest">
                    {sp.commonName}
                    {sp.localName ? ` (${sp.localName})` : ""}
                  </h3>
                </div>
                <p className="mt-0.5 text-sm italic text-muted">{sp.scientificName}</p>
                {sp.description && (
                  <p className="mt-1.5 text-xs text-ink leading-relaxed">{sp.description}</p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">
                {sp.treeCount} trees
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
