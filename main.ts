// main.ts — hand-in program the grader runs (Node 22, stdlib only).
// Copies game/ and screenshots/ into the output directory, then writes
// dossier.json from that output with the kit's buildDossier and the
// scorer's caps. Same repo in, same bytes out, every run.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });
for (const part of ["game", "screenshots"]) {
  const src = join(root, part);
  mkdirSync(join(out, part), { recursive: true });
  if (existsSync(src)) cpSync(src, join(out, part), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
console.log(`tide-and-ember-duel: game, screenshots and dossier.json written to ${out}`);
