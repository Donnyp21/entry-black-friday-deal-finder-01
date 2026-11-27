// Bargain Verdict — the hand-in program (Node 22, standard library only).
//
// It copies this repository's app/ and screenshots/ into the output
// directory and writes /output/dossier.json with the kit's vendored
// buildDossier, so the sealed scorer can check the site and the judge can
// read it. Run locally with MAKEFUN_OUTPUT_DIR set; the grader runs it with
// /output. It must write the same bytes on both of its runs, so it does no
// reading of clocks, randomness or the network — only plain file copies.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Fresh output directory, then the whole static site, then the screenshots.
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

// The dossier is byte for byte what the vendored library writes from the
// files just copied: the gate rebuilds it with its own copy and compares.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
