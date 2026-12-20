/**
 * Resets the Rooted demo database back to its initial classroom state.
 * Run with: npm run db:reset
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(__dirname, "..");
const uploadsDir = path.join(rootDir, "uploads");

console.log("Resetting SQLite database with Prisma...");
execSync("npx prisma db push --force-reset --skip-generate", {
  cwd: rootDir,
  stdio: "inherit",
});

console.log("Re-seeding demo data...");
execSync("npx tsx prisma/seed.ts", {
  cwd: rootDir,
  stdio: "inherit",
});

// Clear any user-uploaded files while keeping .gitkeep intact
if (fs.existsSync(uploadsDir)) {
  for (const entry of fs.readdirSync(uploadsDir)) {
    if (entry === ".gitkeep") continue;
    fs.rmSync(path.join(uploadsDir, entry), { force: true, recursive: true });
  }
  console.log("Cleared local uploads/ directory.");
}

console.log("Demo data reset complete.");
