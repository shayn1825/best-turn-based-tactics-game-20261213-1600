// main.ts — hand Skybound Isles Tactics to the grader.
// Copies the playable game and its screenshots into the output folder,
// then asks the kit library to write the dossier the judge reads.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// The bounty caps the dossier text at 160 KiB and screenshots at 4 x 256 KiB.
const dossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
};

function copyEntryTree(name: string): void {
  cpSync(join(repoRoot, name), join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyEntryTree('game');
copyEntryTree('screenshots');

const dossierBytes = buildDossier(outputDir, dossierCaps);
writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
console.log('skybound-isles: game + screenshots copied, dossier.json written ('
  + dossierBytes.length + ' bytes)');
