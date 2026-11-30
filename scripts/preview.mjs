// Serves the static export in ./out like GitHub Pages would (base path + gzip).
// Usage: npm run build && npm run preview   (optionally NEXT_PUBLIC_BASE_PATH=/fight-gear)
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { createGzip } from 'node:zlib';

const root = path.resolve('out');
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');
const port = Number(process.env.PORT ?? 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.txt', '.md', '.svg']);

async function resolveFile(urlPath) {
  const target = path.join(root, decodeURIComponent(urlPath));
  if (!target.startsWith(root)) return null;
  for (const candidate of [target, path.join(target, 'index.html'), `${target}.html`]) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      // try the next candidate
    }
  }
  return null;
}

http
  .createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (base && !url.pathname.startsWith(base)) {
      res.writeHead(302, { Location: `${base}/` });
      res.end();
      return;
    }
    const file = await resolveFile(url.pathname.slice(base.length) || '/');
    const served = file ?? path.join(root, '404.html');
    const ext = path.extname(served);
    const headers = { 'Content-Type': TYPES[ext] ?? 'application/octet-stream', 'Cache-Control': 'max-age=600' };
    const gzip = COMPRESSIBLE.has(ext) && /\bgzip\b/.test(String(req.headers['accept-encoding'] ?? ''));
    if (gzip) headers['Content-Encoding'] = 'gzip';
    res.writeHead(file ? 200 : 404, headers);
    const stream = createReadStream(served).on('error', () => res.end());
    (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
  })
  .listen(port, () => {
    console.log(`FIGHT Gear preview: http://localhost:${port}${base}/`);
  });
