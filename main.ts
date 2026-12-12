// CANDI LABYRINTH — 5 Depths · 9 Bronze Keys · 5 Golden Gates
// Hand-in program for the make.fun maze bounty (harness program/v1).
//
// The job is small and strict: stage the playable game and its four
// screenshots into the output directory, then seal them with the dossier
// the gate rebuilds byte for byte. Everything here is deterministic —
// directory walks are sorted, no clock or random source is consulted,
// and the only bytes written are copies of repository files plus the
// canonical dossier.

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The gate's caps, mirrored so this program refuses exactly where the
// scorer would: 160 KiB of dossier text, at most four screenshots of
// 256 KiB, and a game tree of at most 993 entries / 48 MiB.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  throw new Error(`candi-labyrinth hand-in: ${message}`);
}

// Copy one directory tree into place. Entries are visited in sorted
// order so two runs walk the same path; anything that is neither a
// plain file nor a directory is refused, because the gate counts
// game/ as plain files and directories only.
function stageTree(fromDir: string, toDir: string): number {
  mkdirSync(toDir, { recursive: true });
  let staged = 0;
  for (const name of readdirSync(fromDir).sort()) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    const info = statSync(from);
    if (info.isDirectory()) {
      staged += stageTree(from, to);
    } else if (info.isFile()) {
      copyFileSync(from, to);
      staged += 1;
    } else {
      fail(`refusing non-regular entry ${from}`);
    }
  }
  return staged;
}

// The screenshots are renders the maker captured with the game's own
// ?shot= states (see shots.json). Before staging, hold each one to the
// gate's shape: present in the right count, a JPEG or PNG by name, and
// within the 256 KiB cap. Pixel dimensions are the maker's capture
// discipline — every shot is framed 1280x480 — and the gate re-checks
// them on what this program writes.
function checkShots(shotsDir: string): string[] {
  const names = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
  if (names.length < 3 || names.length > CAPS.screenshots.max) {
    fail(`screenshots/ holds ${names.length} images, the gate takes 3 to ${CAPS.screenshots.max}`);
  }
  for (const name of names) {
    if (!/\.(jpe?g|png)$/i.test(name)) fail(`screenshot ${name} is not a JPEG or PNG`);
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > CAPS.screenshots.max_bytes) fail(`screenshot ${name} is ${bytes} bytes, over the 256 KiB cap`);
  }
  return names;
}

function main(): void {
  const gameFrom = join(repoRoot, 'game');
  const shotsFrom = join(repoRoot, 'screenshots');
  if (!existsSync(join(gameFrom, 'index.html'))) fail('game/index.html is missing');
  if (!existsSync(shotsFrom)) fail('screenshots/ is missing');

  const shotNames = checkShots(shotsFrom);

  // Start from a clean stage so a re-run can never leave stale bytes
  // behind: the two grader runs must write identical output.
  for (const part of ['game', 'screenshots', 'dossier.json']) {
    rmSync(join(outDir, part), { recursive: true, force: true });
  }
  mkdirSync(outDir, { recursive: true });

  const gameFiles = stageTree(gameFrom, join(outDir, 'game'));
  stageTree(shotsFrom, join(outDir, 'screenshots'));

  const dossier = buildDossier(outDir, CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  console.log(
    `candi-labyrinth: staged ${gameFiles} game files, ${shotNames.length} screenshots (${shotNames.join(', ')}), dossier ${dossier.length} bytes -> ${outDir}`,
  );
}

main();
