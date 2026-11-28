// Black Friday Deal Finder — entrypoint for black-friday-deal-finder-01.
// Node 22, standard library only. The site is app/ (plain static files: HTML,
// CSS and ES modules, no build step, nothing loaded over the network) and the
// screenshots are screenshots/. This program copies both into the output
// directory and writes /output/dossier.json through the vendored make.fun
// frontend library, which is the summary the judge reads.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//   node serve.ts   (dev server for app/, see serve.ts)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: text_max_bytes shapes the dossier; the rest refuse an
// entry the scorer would refuse (more than 4 screenshots, one over 256 KiB,
// more than 993 files or 16 MiB in app/).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('wrote', join(out, 'dossier.json'), dossier.length, 'bytes');
