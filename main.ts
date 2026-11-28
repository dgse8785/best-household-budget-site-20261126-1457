// Hearth Ledger — the program that hands this entry in to make.fun.
// Written for Node 22 using only the standard library. It does three
// things: find the output folder, copy the site and its screenshots
// into it, then ask the vendored library to write the dossier file.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The repository root is the folder this file lives in.
const rootDir = fileURLToPath(new URL(".", import.meta.url));
// Graders set MAKEFUN_OUTPUT_DIR; a plain /output is the fallback.
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Copy the static site first: app/ is served exactly as it is stored.
mkdirSync(targetDir, { recursive: true });
cpSync(join(rootDir, "app"), join(targetDir, "app"), { recursive: true });

// Screenshots travel beside the site; the folder itself must exist
// in the output even before we know whether any shots were kept.
const shotsSource = join(rootDir, "screenshots");
mkdirSync(join(targetDir, "screenshots"), { recursive: true });
if (existsSync(shotsSource)) {
  cpSync(shotsSource, join(targetDir, "screenshots"), { recursive: true });
}

// The dossier has to match, byte for byte, what the gate rebuilds
// from the same files, so the limits below mirror the kit's starter:
// 160 KiB of source text, at most 4 screenshots of 256 KiB each, and
// an app folder capped at 993 entries and 16 MiB.
const dossierText = buildDossier(targetDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(targetDir, "dossier.json"), dossierText);
