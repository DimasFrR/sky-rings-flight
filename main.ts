// Sky Rings: Alpine Flight — make.fun entrypoint (Node 22, standard library only).
// The grader copies this repository, runs `node main.ts`, and reads the build
// output from $MAKEFUN_OUTPUT_DIR (or /output when the variable is unset):
//   - game/        the playable game, copied verbatim
//   - screenshots/ the four judged screenshots, copied verbatim
//   - dossier.json the build dossier (files, hashes, metadata), written here
// Everything the entry needs ships inside this repository: main.ts reads
// nothing from the network, the environment, or the git history.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

mkdirSync(out, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  const src = join(here, folder);
  if (!existsSync(src)) throw new Error(`missing ${folder}/ in the repository`);
  cpSync(src, join(out, folder), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// dossier bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files, in all, or a path under game/ over 1000 bytes).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log(`Sky Rings build ready: ${out}`);
