/**
 * Twin Lanterns — make.fun submission entrypoint (Node 22, standard library only).
 * Copies static game/ and screenshots/ assets into MAKEFUN_OUTPUT_DIR (or /output)
 * and builds a deterministic dossier.json via the vendored makefun-game library.
 */
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const SUBMISSION_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(src: string, dest: string): void {
  if (existsSync(dest)) {
    rmSync(dest, { recursive: true, force: true });
  }
  mkdirSync(dest, { recursive: true });
  if (existsSync(src)) {
    cpSync(src, dest, { recursive: true });
  }
}

function runSubmissionExport(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });

  const gameSrc = join(REPO_ROOT, 'game');
  const shotsSrc = join(REPO_ROOT, 'screenshots');
  const gameDest = join(OUTPUT_DIR, 'game');
  const shotsDest = join(OUTPUT_DIR, 'screenshots');

  copyDirectoryClean(gameSrc, gameDest);
  copyDirectoryClean(shotsSrc, shotsDest);

  try {
    const dossierBytes = buildDossier(OUTPUT_DIR, SUBMISSION_CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierBytes);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`Twin Lanterns export rejected by dossier guard: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

runSubmissionExport();
