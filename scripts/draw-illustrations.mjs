/**
 * Draws the site's artwork into public/illustrations.
 *
 *   node scripts/draw-illustrations.mjs
 *
 * canopy.svg is Amir Temur Square seen from above. Every crown stands at the
 * position of a real tree in public/known-trees/tashkent.json (OpenStreetMap,
 * ODbL). Crown sizes are drawn, not measured. The other files are one leaf per
 * species, plus a sapling, a stressed leaf and a stump for the demo photos.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (name, svg) => writeFileSync(join(root, "public/illustrations", name), svg);
const f = (n) => Number(n.toFixed(1));

function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Park from above ---------- */

const VIEW = { lat: 41.3114, lng: 69.2781, width: 540, height: 310 }; // metres
const LAWN = "#b9d189";
const CROWNS = [
  ["#1f5a30", "#2f7a3d", "#58a04c"],
  ["#2a6a34", "#438d42", "#7cb757"],
  ["#17492b", "#27693a", "#478f49"],
  ["#3b7a35", "#5c9d43", "#97c65f"],
];
const SHAPES = 5;

function crownShape(seed) {
  const rnd = random(seed);
  const lobes = 9 + Math.floor(rnd() * 3);
  const ring = Array.from({ length: lobes }, (_, i) => {
    const a = ((i + rnd() * 0.5) / lobes) * Math.PI * 2;
    const d = 62 + rnd() * 10;
    return [Math.cos(a) * d, Math.sin(a) * d, 28 + rnd() * 10];
  });
  const dots = Array.from({ length: 9 }, () => {
    const a = Math.PI * (0.85 + rnd() * 0.9);
    const d = 12 + rnd() * 46;
    return [Math.cos(a) * d, Math.sin(a) * d, 9 + rnd() * 9];
  });
  const circles = (list) =>
    list.map(([x, y, r]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`).join("");
  return {
    outline: `<circle r="70"/>${circles(ring)}`,
    // Light comes from the top left, so the lit planes shift that way.
    middle: `<g transform="translate(-10 -11) scale(.78)"><circle r="66"/>${circles(ring)}</g>`,
    light: circles(dots),
  };
}

function drawCanopy() {
  const { trees } = JSON.parse(readFileSync(join(root, "public/known-trees/tashkent.json"), "utf8"));
  const perLat = 111320;
  const perLng = perLat * Math.cos((VIEW.lat * Math.PI) / 180);
  const { width: W, height: H } = VIEW;

  const placed = trees
    .map(([lat, lng]) => [(lng - VIEW.lng) * perLng + W / 2, (VIEW.lat - lat) * perLat + H / 2])
    .filter(([x, y]) => x > -10 && x < W + 10 && y > -10 && y < H + 10)
    .sort((a, b) => a[1] - b[1]);

  const rnd = random(41);
  const crowns = placed.map(([x, y]) => ({
    x,
    y,
    s: (4.6 + rnd() * rnd() * 5) / 100,
    shape: Math.floor(rnd() * SHAPES),
    tone: Math.floor(rnd() * CROWNS.length),
    turn: Math.floor(rnd() * 5) * 9 - 18,
  }));

  const shapes = Array.from({ length: SHAPES }, (_, i) => crownShape(100 + i));
  const defs = shapes
    .map(
      (shape, i) =>
        `<g id="o${i}">${shape.outline}</g>` +
        CROWNS.map(
          ([dark, mid, light], t) =>
            `<g id="c${i}${t}"><g fill="${dark}">${shape.outline}</g><g fill="${mid}">${shape.middle}</g><g fill="${light}">${shape.light}</g></g>`
        ).join("")
    )
    .join("");
  const place = (c, dx = 0) =>
    `transform="translate(${f(c.x + dx)} ${f(c.y + dx)}) rotate(${c.turn}) scale(${c.s.toFixed(3)})"`;

  out(
    "canopy.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMid slice"><defs>${defs}</defs>` +
      `<rect width="${W}" height="${H}" fill="${LAWN}"/>` +
      `<g fill="#2c4a1f" opacity=".42">${crowns.map((c) => `<use href="#o${c.shape}" ${place(c, c.s * 48)}/>`).join("")}</g>` +
      crowns.map((c) => `<use href="#c${c.shape}${c.tone}" ${place(c)}/>`).join("") +
      `</svg>\n`
  );
  return placed.length;
}

/* ---------- Leaves ---------- */

const mirror = (points) => [...points, ...points.slice().reverse().map(([x, y]) => [-x, y])];
const polygon = (points) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;

/** Outline of a simple leaf: `half(t)` is its half-width from base (0) to tip (1). */
function toothed(length, half, { teeth = 0, depth = 0, from = 0, skew = 0 } = {}) {
  const side = (dir) =>
    Array.from({ length: 121 }, (_, i) => {
      const t = i / 120;
      const phase = (t * teeth) % 1;
      const tooth = teeth && t > from && t < 0.97 ? depth * phase * Math.min(1, (1 - t) * 5) : 0;
      return [dir * (half(t) * (1 + dir * skew) + tooth), length / 2 - t * length];
    });
  return polygon([...side(1), ...side(-1).reverse()]);
}

const line = (d, width, colour) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

function pairedVeins(length, half, count, lift = 0.5) {
  return Array.from({ length: count }, (_, i) => {
    const t = 0.1 + (i / count) * 0.76;
    const y = length / 2 - t * length;
    const x = half(t + 0.06) * 0.86;
    return [1, -1]
      .map((d) => `M0 ${f(y)}Q${f(d * x * 0.55)} ${f(y - x * lift * 0.35)} ${f(d * x)} ${f(y - x * lift)}`)
      .join("");
  }).join("");
}

/** Leaf body: cast shadow, blade, shaded right half, veins, stalk. */
function blade(id, d, { fill, shade, vein, stalk, veins, midrib }) {
  return (
    `<clipPath id="${id}"><path d="${d}"/></clipPath>` +
    `<g transform="translate(16 20)" fill="#14211a" opacity=".16"><path d="${d}"/>${line(stalk, 9, "#14211a")}</g>` +
    line(stalk, 9, vein) +
    `<path d="${d}" fill="${fill}"/><g clip-path="url(#${id})"><rect x="0" y="-300" width="400" height="600" fill="${shade}"/>` +
    `${line(veins, 3, vein)}</g>${line(midrib, 5, vein)}`
  );
}

const frame = (label, ground, body, turn = 0) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" role="img" aria-label="${label}">` +
  `<rect width="640" height="480" fill="${ground}"/><g transform="translate(320 232) rotate(${turn})">${body}</g></svg>\n`;

const heart = (w) => (t) => w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.56)), 0.8) * (1 - t * 0.12);
const oval = (w, peak = 0.7) => (t) => w * Math.pow(Math.sin(Math.PI * Math.pow(t, peak)), 0.95);

function drawLeaves() {
  const plane = polygon(
    mirror([
      [0, 118], [22, 112], [62, 134], [84, 120], [118, 128], [122, 100], [168, 92], [134, 66], [132, 42],
      [92, 34], [74, 12], [112, 2], [128, -22], [160, -18], [168, -48], [216, -62], [172, -82], [164, -112],
      [128, -96], [96, -104], [66, -78], [54, -104], [70, -128], [52, -152], [58, -182], [28, -184], [0, -222],
    ])
  );
  out(
    "chinar.svg",
    frame(
      "Leaf of the Oriental plane",
      "#dfe9c4",
      blade("a", plane, {
        fill: "#4f9a45", shade: "#3c8439", vein: "#cfe6a4",
        stalk: "M0 112Q6 170 -14 214",
        midrib: "M0 116L0 -206",
        veins: "M0 112Q92 40 200 -62M0 112Q-92 40 -200 -62M0 114Q70 116 154 94M0 114Q-70 116 -154 94M0 -40L40 -96M0 -40L-40 -96M0 -98L34 -142M0 -98L-34 -142M96 40L136 -10M-96 40L-136 -10M120 18L150 40M-120 18L-150 40",
      }),
      -10
    )
  );

  const catalpa = heart(172);
  out(
    "catalpa.svg",
    frame(
      "Leaf of the southern catalpa",
      "#f0e7b8",
      blade("a", toothed(380, catalpa), {
        fill: "#7db74f", shade: "#68a343", vein: "#e4f0b2",
        stalk: "M0 186Q-4 206 10 232", midrib: "M0 188L0 -176",
        veins: pairedVeins(380, catalpa, 6, 0.75),
      }),
      14
    )
  );

  const mulberry = heart(138);
  out(
    "mulberry.svg",
    frame(
      "Leaf of the white mulberry",
      "#d5e6d3",
      blade("a", toothed(350, mulberry, { teeth: 15, depth: 15, from: 0.08 }), {
        fill: "#3f8f4a", shade: "#30793d", vein: "#bfe0a8",
        stalk: "M0 172Q8 196 -6 226", midrib: "M0 174L0 -160",
        veins: pairedVeins(350, mulberry, 6, 0.8),
      }),
      -12
    )
  );

  const hackberry = oval(88, 0.62);
  out(
    "hackberry.svg",
    frame(
      "Leaf of the Caucasian hackberry",
      "#e6e4cd",
      blade("a", toothed(390, hackberry, { teeth: 21, depth: 9, from: 0.35, skew: 0.1 }), {
        fill: "#5f8f3c", shade: "#4c7a31", vein: "#d6e3a6",
        stalk: "M0 192Q4 206 -6 224", midrib: "M0 194L0 -180",
        veins: pairedVeins(390, hackberry, 8, 1),
      }),
      24
    )
  );

  const leaflet = oval(31, 0.75);
  const pairs = [120, 52, -16, -84];
  const one = (x, y, turn, i) =>
    `<g transform="translate(${x} ${y}) rotate(${turn}) translate(0 -74)">${blade(`l${i}`, toothed(148, leaflet, { teeth: 11, depth: 4 }), {
      fill: "#6aa84b", shade: "#558f3d", vein: "#d9ebae",
      stalk: "M0 72L0 78", midrib: "M0 72L0 -62", veins: pairedVeins(148, leaflet, 5, 0.9),
    })}</g>`;
  out(
    "ash.svg",
    frame(
      "Leaf of the Sogdian ash",
      "#dbe7ee",
      `<g transform="translate(0 22) scale(.8)">${line("M0 226Q8 60 0 -122", 7, "#8fb765")}` +
        pairs.map((y, i) => one(6, y, 64, `r${i}`) + one(-2, y, -64, `s${i}`)).join("") +
        `${one(0, -112, 0, "t")}</g>`,
      8
    )
  );

  const scales = (x0, y0, angle, length, size) => {
    const n = Math.floor(length / (size * 1.05));
    const a = (angle * Math.PI) / 180;
    return Array.from({ length: n }, (_, i) => {
      const x = x0 + Math.sin(a) * i * size * 1.05;
      const y = y0 - Math.cos(a) * i * size * 1.05;
      const s = size * (1 - (i / n) * 0.45);
      return (
        `<g transform="translate(${f(x)} ${f(y)}) rotate(${angle})">` +
        `<path d="M0 ${f(-s)}Q${f(-s)} ${f(-s * 0.2)} ${f(-s * 0.5)} ${f(s * 0.7)}L0 ${f(s * 0.4)}Z" fill="#4c8a63"/>` +
        `<path d="M0 ${f(-s)}Q${f(s)} ${f(-s * 0.2)} ${f(s * 0.5)} ${f(s * 0.7)}L0 ${f(s * 0.4)}Z" fill="#35714e"/></g>`
      );
    }).join("");
  };
  const sprig =
    [[0, 130, 44, 150], [0, 128, -46, 156], [0, 70, 40, 150], [0, 66, -42, 142], [0, 6, 36, 128], [0, 0, -38, 124], [0, -58, 32, 92], [0, -62, -32, 88]]
      .map(([x, y, a, l]) => scales(x, y, a, l, 17)).join("") + scales(0, 190, 0, 380, 20);
  const berry = (x, y, r) =>
    `<circle cx="${x + 5}" cy="${y + 7}" r="${r}" fill="#14211a" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="#38506f"/>` +
    `<path d="M${x - r * 0.62} ${y}A${r * 0.62} ${r * 0.62} 0 0 1 ${x} ${y - r * 0.62}" fill="none" stroke="#a9bdd6" stroke-width="4" stroke-linecap="round"/>`;
  out(
    "juniper.svg",
    frame(
      "Sprig of the Zeravshan juniper",
      "#e9dfd3",
      `${line("M4 224Q-4 120 0 40", 10, "#8a6547")}${sprig}${berry(62, 84, 18)}${berry(-54, 26, 16)}${berry(44, -22, 14)}`,
      12
    )
  );

  /* ---------- Demo photos that are not a species ---------- */

  const young = oval(46, 0.72);
  const small = (x, y, turn, scale, i) =>
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale}) translate(0 -92)">${blade(`y${i}`, toothed(180, young), {
      fill: "#7dbb52", shade: "#66a344", vein: "#e0f0b4", stalk: "M0 88L0 96", midrib: "M0 88L0 -74", veins: pairedVeins(180, young, 5, 0.9),
    })}</g>`;
  out(
    "sapling.svg",
    frame(
      "Young sapling tied to a stake",
      "#d9e8d5",
      `<g transform="translate(0 30) scale(.86)"><ellipse cx="0" cy="206" rx="200" ry="34" fill="#8b6a4d"/><ellipse cx="-14" cy="198" rx="132" ry="18" fill="#a5815f"/>` +
        `<path d="M52 204L52 -96" stroke="#c9a877" stroke-width="15"/><path d="M57 204L57 -96" stroke="#a98757" stroke-width="5"/>` +
        line("M-6 200Q-12 60 0 -84", 9, "#7a6a3f") +
        small(-7, 74, -58, 0.8, 1) + small(-8, 26, 58, 0.74, 2) + small(-4, -28, -48, 0.86, 3) + small(-2, -62, 44, 0.8, 4) + small(0, -84, -4, 0.96, 5) +
        `${line("M-9 100Q22 86 52 98", 7, "#c7431a")}</g>`
    )
  );

  const dry = heart(150);
  out(
    "attention.svg",
    frame(
      "Leaf with brown, dried edges",
      "#f3dccb",
      `<g transform="scale(1 .96)">${blade("a", toothed(370, dry, { teeth: 9, depth: 22, from: 0.1 }), {
        fill: "#a9672f", shade: "#925526", vein: "#f1d58f",
        stalk: "M0 180Q-14 200 -4 230", midrib: "M0 184L0 -168", veins: "",
      })}<g transform="translate(0 16) scale(.76 .8)"><path d="${toothed(370, dry, { teeth: 6, depth: 26, from: 0.1 })}" fill="#d9b44a"/></g>` +
        `<g transform="translate(0 34) scale(.46 .58)"><path d="${toothed(370, dry, { teeth: 5, depth: 30 })}" fill="#9fae49"/></g>` +
        `${line(pairedVeins(370, dry, 6, 0.75), 3, "#f1d58f")}${line("M0 184L0 -168", 5, "#f1d58f")}` +
        `<ellipse cx="66" cy="22" rx="17" ry="12" fill="#f3dccb"/><ellipse cx="-74" cy="68" rx="12" ry="16" fill="#f3dccb"/><ellipse cx="-40" cy="-52" rx="9" ry="7" fill="#f3dccb"/></g>`,
      -16
    )
  );

  const rnd = random(7);
  const wobble = Array.from({ length: 5 }, () => [rnd() * Math.PI * 2, 0.012 + rnd() * 0.016]);
  const ring = (r) =>
    polygon(
      Array.from({ length: 72 }, (_, i) => {
        const a = (i / 72) * Math.PI * 2;
        const w = wobble.reduce((sum, [p, m], k) => sum + m * Math.sin(a * (k + 2) + p), 1);
        return [Math.cos(a) * r * w - (190 - r) * 0.1, Math.sin(a) * r * w - (190 - r) * 0.06];
      })
    );
  const rings = [176, 163, 146, 134, 116, 101, 80, 64, 44, 28, 13];
  out(
    "stump.svg",
    frame(
      "Growth rings of a cut trunk",
      "#e3ddd0",
      `<path d="${ring(196)}" transform="translate(18 22)" fill="#14211a" opacity=".18"/><path d="${ring(196)}" fill="#6b4c33"/><path d="${ring(182)}" fill="#dcb683"/>` +
        `<path d="${ring(116)}" fill="#cfa36c"/>` +
        rings.map((r, i) => `<path d="${ring(r)}" fill="none" stroke="#a87a48" stroke-width="${i % 3 ? 3 : 5}"/>`).join("") +
        `<path d="M-16 -10L150 62L132 74Z" fill="#6b4c33"/>`
    )
  );
}

const count = drawCanopy();
drawLeaves();
console.log(`Drew canopy.svg with ${count} trees and 9 illustrations.`);
