// Hands the game in: copies game/ and screenshots/ to the output directory
// and writes dossier.json with buildDossier from the kit's library.
// Run it from anywhere: every path comes from this file's own location,
// and MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function clearOutput(dir: string): void {
  rmSync(join(dir, 'game'), { recursive: true, force: true });
  rmSync(join(dir, 'screenshots'), { recursive: true, force: true });
  rmSync(join(dir, 'dossier.json'), { force: true });
}

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

function main(): void {
  if (!existsSync(join(REPO_ROOT, 'game'))) {
    throw new Error('game/: no such directory in the repository');
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  clearOutput(OUTPUT_DIR);
  cpSync(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });
  if (existsSync(join(REPO_ROOT, 'screenshots'))) {
    cpSync(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'), {
      recursive: true,
    });
  }
  const dossier = buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  const gameFiles = countFiles(join(OUTPUT_DIR, 'game'));
  const shots = existsSync(join(OUTPUT_DIR, 'screenshots'))
    ? readdirSync(join(OUTPUT_DIR, 'screenshots')).length : 0;
  console.log(
    `handed in: ${OUTPUT_DIR} (${gameFiles} game files, ${shots} screenshots, dossier ${dossier.length} bytes)`,
  );
}

main();
