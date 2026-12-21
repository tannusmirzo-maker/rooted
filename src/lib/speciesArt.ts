const LEAVES: Record<string, string> = {
  PLAORI: "chinar",
  CATBIG: "catalpa",
  MORALB: "mulberry",
  FRASOG: "ash",
  CELCAU: "hackberry",
  JUNSER: "juniper",
};

/** Leaf drawing for a species code; species added later fall back to a sapling. */
export function speciesArt(code: string): string {
  return `/illustrations/${LEAVES[code] ?? "sapling"}.svg`;
}
