import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Rooted warm botanical palette
        cream: "#f4ecdd",
        forest: "#1e4636",
        "forest-light": "#2d5f4a",
        "forest-dark": "#153226",
        terracotta: "#b85c38",
        "terracotta-dark": "#964829",
        teal: "#2a9d8f",
        "teal-dark": "#217a70",
        mint: "#e3ede6",
        sand: "#e6dcc6",
        "sand-dark": "#d4c7a9",
        ink: "#22302a",
        muted: "#516159",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-lato)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        paper: "0 1px 2px rgba(30, 70, 54, 0.06), 0 4px 14px rgba(30, 70, 54, 0.06)",
        card: "0 2px 0 rgba(30, 70, 54, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
