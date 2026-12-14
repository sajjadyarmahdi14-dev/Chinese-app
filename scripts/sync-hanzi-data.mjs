import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const hanziDataRoot = path.dirname(require.resolve('hanzi-writer-data/package.json'));

const dataDir = path.resolve(process.cwd(), 'src/data');
const outDir = path.resolve(process.cwd(), 'public/hanzi-data');

const hanziSet = new Set();

function collectFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full);
    } else if (entry.name.endsWith('.json') || entry.name.endsWith('.ts')) {
      const content = fs.readFileSync(full, 'utf8');
      const matches = content.match(/\p{Script=Han}/gu);
      if (matches) {
        for (const ch of matches) {
          hanziSet.add(ch);
        }
      }
    }
  }
}

collectFiles(dataDir);

fs.mkdirSync(outDir, { recursive: true });

let copied = 0;
let skipped = 0;
const missingList = [];

for (const ch of hanziSet) {
  const srcFile = path.join(hanziDataRoot, `${ch}.json`);
  const destFile = path.join(outDir, `${ch}.json`);
  if (fs.existsSync(srcFile)) {
    fs.copyFileSync(srcFile, destFile);
    copied++;
  } else {
    skipped++;
    missingList.push(ch);
  }
}

console.log(
  `[sync-hanzi-data] Synced ${copied} Hanzi stroke files into public/hanzi-data (skipped ${skipped}: ${missingList.join('')})`
);
