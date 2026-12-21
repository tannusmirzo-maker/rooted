/**
 * Downloads a snapshot of trees that are already mapped in OpenStreetMap
 * (natural=tree) for Tashkent and saves it to public/known-trees/tashkent.json.
 *
 * Runs automatically after `npm install` (see "postinstall" in package.json),
 * so every deploy ships a fresh copy and the map never depends on slow public
 * servers during a demo. It never fails the install: on error it keeps the
 * previous file (if any) and exits normally.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BBOX = { south: 41.17, west: 69.08, north: 41.43, east: 69.46 };
const ENDPOINTS = [
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const OUT = path.join(process.cwd(), "public", "known-trees", "tashkent.json");

function splitBox({ south, west, north, east }, rows, cols) {
  const boxes = [];
  const dLat = (north - south) / rows;
  const dLng = (east - west) / cols;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      boxes.push([
        +(south + r * dLat).toFixed(4),
        +(west + c * dLng).toFixed(4),
        +(south + (r + 1) * dLat).toFixed(4),
        +(west + (c + 1) * dLng).toFixed(4),
      ]);
    }
  }
  return boxes;
}

async function query(box) {
  const q = `[out:json][timeout:90];node["natural"="tree"](${box.join(",")});out;`;
  for (let round = 0; round < 3; round++) {
    for (const endpoint of ENDPOINTS) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
            "User-Agent": "Rooted-TreePassport/1.0 (student project, Tashkent)",
          },
          body: "data=" + encodeURIComponent(q),
          signal: AbortSignal.timeout(100000),
        });
        const text = await res.text();
        const json = JSON.parse(text);
        if (!Array.isArray(json.elements)) throw new Error("no elements");
        return json.elements;
      } catch (err) {
        console.log(`  ${endpoint} round ${round + 1} failed: ${err.message}`);
      }
    }
    // Public servers often rate-limit bursts: wait longer before the next round.
    await new Promise((r) => setTimeout(r, 8000 * (round + 1)));
  }
  return null;
}

async function main() {
  console.log("[known-trees] Downloading OpenStreetMap trees for Tashkent…");
  const seen = new Set();
  const trees = [];
  const missing = [];
  for (const box of splitBox(BBOX, 3, 3)) {
    const elements = await query(box);
    if (!elements) {
      missing.push(box);
      console.log(`  box ${box.join(",")}: FAILED (map will load this area live)`);
      continue;
    }
    for (const el of elements) {
      if (typeof el.lat !== "number" || typeof el.lon !== "number") continue;
      const lat = +el.lat.toFixed(5);
      const lng = +el.lon.toFixed(5);
      const key = `${lat},${lng}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const t = el.tags ?? {};
      const species = t.species || t["species:en"] || t.taxon || t.genus || "";
      const leaf = t.leaf_type === "broadleaved" ? "b" : t.leaf_type === "needleleaved" ? "n" : "";
      trees.push(species || leaf ? [lat, lng, species.slice(0, 40), leaf] : [lat, lng]);
    }
    console.log(`  box ${box.join(",")}: ${elements.length} trees`);
    await new Promise((r) => setTimeout(r, 1500));
  }
  if (trees.length < 100) throw new Error(`only ${trees.length} trees, keeping old file`);
  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(
    OUT,
    JSON.stringify({
      source: "OpenStreetMap contributors (ODbL), natural=tree",
      area: "Tashkent",
      bbox: [BBOX.south, BBOX.west, BBOX.north, BBOX.east],
      missing,
      downloadedAt: new Date().toISOString(),
      count: trees.length,
      trees,
    })
  );
  console.log(
    `[known-trees] Saved ${trees.length} trees to ${OUT}` +
      (missing.length ? ` (${missing.length} areas will load live)` : "")
  );
}

main().catch((err) => {
  console.log(`[known-trees] Skipped: ${err.message}. The map will load trees live instead.`);
});
