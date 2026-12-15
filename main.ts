// Twinframe hand-in. The game itself is static files under game/; this
// program is only the courier the grader runs: it copies game/ and
// screenshots/ into the output folder and writes dossier.json with the
// vendored make.fun helper, exactly as the kit prescribes.
//
// Play it locally:  node serve.ts   then open http://localhost:8080
// Hand it in:       mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps the scorer enforces (kit.json): at most 4 screenshots of 256 KiB,
// game/ within 993 entries / 48 MiB, source text in the dossier capped so
// the judge outline stays readable.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`twinframe: dossier written (${Buffer.byteLength(dossier)} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`twinframe: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
