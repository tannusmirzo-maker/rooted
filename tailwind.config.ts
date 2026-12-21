import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    // Status and health badge classes live in lib/constants.ts.
    "./src/lib/**/*.ts",
  ],
  theme: {
    extend: {
      colors: {
        ground: "#f3f6ef",
        surface: "#ffffff",
        fill: "#ebf0e4",
        line: "#d8dfd0",
        ink: "#14211a",
        muted: "#55625a",
        lawn: "#b9d189",
        forest: {
          DEFAULT: "#17452c",
          light: "#20603d",
          dark: "#0e2e1d",
        },
        // Reserved: alert means trouble, water means a tree is thirsty.
        alert: { DEFAULT: "#c7431a", dark: "#9c3211", soft: "#fdeee7" },
        water: { DEFAULT: "#0a66c2", dark: "#0a4a8c", soft: "#e6f1fc" },
        warn: { DEFAULT: "#8a5a00", soft: "#fdf3dc" },
      },
      fontFamily: {
        sans: ["var(--font-onest)", "-apple-system", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
