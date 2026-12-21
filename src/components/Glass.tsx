"use client";

import {
  createElement,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";

interface Lens {
  width: number;
  height: number;
  map: string;
}

interface GlassProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "nav" | "section" | "aside" | "header";
  /** Bend what is behind the edges, like a thick pane. Keep it to small, floating pieces. */
  lens?: boolean;
  children: ReactNode;
}

const BEND = 46;

/**
 * Only Chromium can run an SVG filter on the backdrop. Everything else, and
 * touch devices where the filter costs frames, keeps the frosted version.
 */
function canRefract(): boolean {
  return (
    /Chrome\//.test(navigator.userAgent) &&
    CSS.supports("backdrop-filter", "url(#a)") &&
    matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !matchMedia("(prefers-reduced-transparency: reduce)").matches &&
    !matchMedia("(prefers-contrast: more)").matches
  );
}

/** Red and green hold how far each pixel looks sideways: strongest at the rim, none inside. */
function drawLensMap(width: number, height: number, radius: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const image = ctx.createImageData(width, height);
  const r = Math.min(radius, width / 2, height / 2);
  const rim = Math.min(26, height / 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - width / 2;
      const py = y + 0.5 - height / 2;
      const qx = Math.abs(px) - (width / 2 - r);
      const qy = Math.abs(py) - (height / 2 - r);
      const corner = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
      const depth = r - corner - Math.min(Math.max(qx, qy), 0);

      let nx = 0;
      let ny = 0;
      if (qx > 0 && qy > 0) {
        nx = (qx / (corner || 1)) * Math.sign(px);
        ny = (qy / (corner || 1)) * Math.sign(py);
      } else if (qx > qy) {
        nx = Math.sign(px);
      } else {
        ny = Math.sign(py);
      }

      const t = Math.min(1, Math.max(0, 1 - depth / rim));
      const push = 1 - Math.sqrt(1 - t * t);
      const i = (y * width + x) * 4;
      image.data[i] = 128 - nx * push * 127;
      image.data[i + 1] = 128 - ny * push * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export function Glass({ as = "div", lens = false, className = "", style, children, ...rest }: GlassProps) {
  const ref = useRef<HTMLElement | null>(null);
  const id = `lens-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [map, setMap] = useState<Lens | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!lens || !el || !canRefract()) return;
    const observer = new ResizeObserver(() => {
      const width = Math.round(el.offsetWidth);
      const height = Math.round(el.offsetHeight);
      if (!width || !height || width * height > 360_000) {
        setMap(null);
        return;
      }
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      setMap({ width, height, map: drawLensMap(width, height, radius) });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [lens]);

  const lensStyle: CSSProperties = map
    ? { backdropFilter: `url(#${id}) blur(5px) saturate(1.7)` }
    : {};

  return createElement(
    as,
    {
      ...rest,
      ref,
      className: `glass ${map ? "glass-lens" : ""} ${className}`,
      style: { ...style, ...lensStyle },
    },
    map && (
      <svg key="lens" aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <filter
          id={id}
          x="0"
          y="0"
          width={map.width}
          height={map.height}
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feImage href={map.map} x="0" y="0" width={map.width} height={map.height} result="map" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={BEND}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
    ),
    children
  );
}
