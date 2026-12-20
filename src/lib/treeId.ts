import type { Prisma } from "@prisma/client";

/**
 * Generates the 6-letter species code used in tree passport IDs:
 * first 3 letters of the genus + first 3 letters of the species.
 * Example: "Platanus orientalis" -> "PLAORI"
 */
export function buildSpeciesCode(scientificName: string): string {
  const words = scientificName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  if (words.length < 2) {
    // Fallback if someone enters a single-word name
    return (words[0] || "SPECIES").slice(0, 6).padEnd(3, "X");
  }

  const genus = words[0].slice(0, 3).padEnd(3, "X");
  const species = words[1].slice(0, 3).padEnd(3, "X");
  return `${genus}${species}`;
}

/**
 * Atomically allocates the next never-reused passport number inside a
 * Prisma transaction. Format: SPECIES-YEAR-NUMBER (e.g. PLAORI-2025-0007).
 */
export async function generateNextTreeCode(
  tx: Prisma.TransactionClient,
  speciesCode: string,
  plantedAt: Date
): Promise<string> {
  const year = plantedAt.getUTCFullYear();
  const cleanCode = speciesCode.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 6);
  const prefix = `${cleanCode}-${year}`;

  const seq = await tx.treeSequence.upsert({
    where: { prefix },
    update: { lastNumber: { increment: 1 } },
    create: { prefix, lastNumber: 1 },
  });

  // Safety check in case existing rows were inserted manually with a higher number.
  let nextNum = seq.lastNumber;
  const existing = await tx.tree.findMany({
    where: { treeCode: { startsWith: `${prefix}-` } },
    select: { treeCode: true },
  });
  for (const row of existing) {
    const suffix = Number.parseInt(row.treeCode.split("-").pop() ?? "0", 10);
    if (Number.isFinite(suffix) && suffix >= nextNum) {
      nextNum = suffix + 1;
    }
  }
  if (nextNum !== seq.lastNumber) {
    await tx.treeSequence.update({
      where: { prefix },
      data: { lastNumber: nextNum },
    });
  }

  const padded = String(nextNum).padStart(4, "0");
  return `${prefix}-${padded}`;
}
