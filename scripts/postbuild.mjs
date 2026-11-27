// Post-build fix for static hosting (GitHub Pages).
//
// Next.js 16 exports route-segment prefetch files as nested folders, e.g.
//   out/shop/__next.!KHNob3Ap/shop/__PAGE__.txt
// while the client requests the dotted name
//   /shop/__next.!KHNob3Ap.shop.__PAGE__.txt
// A plain static host can't map one to the other, so prefetches would 404.
// This script writes a dotted copy next to every nested segment file.
import { copyFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';

const outDir = path.resolve('out');
let copies = 0;

async function filesUnder(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...(await filesUnder(full)));
    else result.push(full);
  }
  return result;
}

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory() || entry.name === '_next') continue;
    if (entry.name.startsWith('__next.')) {
      for (const file of await filesUnder(full)) {
        if (!file.endsWith('.txt')) continue;
        const relative = path.relative(full, file).split(path.sep).join('.');
        const target = path.join(dir, `${entry.name}.${relative}`);
        await copyFile(file, target);
        copies += 1;
      }
    } else {
      await walk(full);
    }
  }
}

try {
  await stat(outDir);
} catch {
  console.error('postbuild: no ./out folder (run next build first)');
  process.exit(1);
}

await walk(outDir);
console.log(`postbuild: wrote ${copies} dotted segment files for static hosting`);
