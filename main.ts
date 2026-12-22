// BotArena — build entry point (Node 22).
//
// Writes the deliverables to /output:
//   /output/game/index.html   the complete static app (no build step, no network)
//   /output/screenshots/*.png the four entry screenshots
//   /output/dossier.json      machine-readable summary of the entry
//
// Run from the repository root:  node main.ts
// (OUTPUT_DIR can override /output for local testing.)
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir: string = dirname(fileURLToPath(import.meta.url));
const outputDir: string = process.env.OUTPUT_DIR ?? "/output";

function sha256(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function copyInto(src: string, destDir: string): string {
  if (!existsSync(src)) throw new Error(`missing required file: ${src}`);
  mkdirSync(destDir, { recursive: true });
  const dest = join(destDir, src.split("/").pop() as string);
  copyFileSync(src, dest);
  return dest;
}

// 1. The app: a single self-contained HTML file under game/.
const gameOut = copyInto(join(repoDir, "game", "index.html"), join(outputDir, "game"));

// 2. Screenshots (live duel, replay, leaderboard, version comparison).
const shotsDir = join(repoDir, "screenshots");
const shotNames = readdirSync(shotsDir).filter((f) => f.endsWith(".png")).sort();
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`expected 3-4 screenshots, found ${shotNames.length}`);
}
const shotsOut = shotNames.map((name) => copyInto(join(shotsDir, name), join(outputDir, "screenshots")));

// 3. Dossier: what this entry is, how it plays, and how to verify it.
const dossier = {
  title: "BotArena — a replayable duel arena for autonomous bots",
  discipline: "Sealed-bid delivery orders",
  summary:
    "Two bot strategies bid on 30 delivery orders (1-5 capacity units, price ceiling 8-28). " +
    "Each bot starts with 24 capacity; cost is 3 points per unit; the lowest valid bid wins and " +
    "earns its bid minus cost; equal bids go to seat 0. The same order sequence is played twice " +
    "with seats swapped, and the higher total wins. Everything is deterministic from the seed.",
  entrypoint: "game/index.html",
  howToOpen: "Open game/index.html in desktop Chrome. No server, no build step, no network requests.",
  screens: ["Arena / live duel", "Replay", "Leaderboard", "Version comparison", "Developer"],
  bots: [
    { id: "sprint", name: "Sprint", strategy: "Bids low to win volume" },
    { id: "marge", name: "Marge", strategy: "Bids for margin, skips thin orders" },
    { id: "taktik-v1", name: "Taktik v1", strategy: "Adapts to capacity and orders left" },
    { id: "taktik-v2", name: "Taktik v2", strategy: "Taktik + value-density filter and endgame spend-down" },
    { id: "zufall-fix", name: "Zufall-fix", strategy: "Seeded pseudo-random bids (fully deterministic)" },
    { id: "sniper", name: "Sniper", strategy: "Waits for high-margin orders, then undercuts hard" },
  ],
  determinism:
    "The same seed and the same two bots always produce exactly the same duel log. " +
    "The seed and a short hash of the duel log are shown on the Arena and Replay screens, " +
    "and the hash is re-verified when a duel log JSON is imported on the Developer screen.",
  demoDuel: { botA: "taktik-v2", botB: "sprint", seed: "arena-42", logHash: "d7d9592a1b0d28c0" },
  screenshots: shotNames.map((name) => `screenshots/${name}`),
  files: [
    { path: "game/index.html", sha256: sha256(gameOut) },
    ...shotsOut.map((p, i) => ({ path: `screenshots/${shotNames[i]}`, sha256: sha256(p) })),
  ],
  license: "MIT",
};
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");

console.log(`BotArena written to ${outputDir}: game/index.html, ${shotNames.length} screenshots, dossier.json`);
