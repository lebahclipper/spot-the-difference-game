// Twin Lanterns — Spot the Difference: hand-in program (Node 22, standard library only).
// The game itself is the static site under game/ (offline, keyboard + mouse, no network).
// This program copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there with
// buildDossier from the vendored make.fun library, under the scorer's caps.
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: text shapes the dossier bytes; the rest refuse an entry the scorer
// would refuse anyway (screenshot count/size, game file count/bytes/path length).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

/** One line per screenshot handed in, so a local run shows exactly what shipped. */
function screenshotSummary(dir: string): string[] {
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) return ['screenshots/: missing'];
  return readdirSync(shotsDir)
    .filter((name) => !name.startsWith('.'))
    .sort()
    .map((name) => `screenshots/${name}: ${statSync(join(shotsDir, name)).size} bytes`);
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Twin Lanterns handed in: dossier.json (${Buffer.byteLength(dossier)} bytes) -> ${outputDir}`);
  for (const line of screenshotSummary(outputDir)) console.log(' ', line);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; the grader keeps a run's output
  // from us, so this local report is where a refusal gets read before submit.
  console.error('main.ts: no dossier.json written — buildDossier refused this entry.');
  console.error('  reason:', err.message);
  console.error('  caps:', JSON.stringify(caps));
  for (const line of screenshotSummary(outputDir)) console.error(' ', line);
  process.exitCode = 1;
}
