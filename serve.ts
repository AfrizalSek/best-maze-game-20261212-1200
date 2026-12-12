// Local preview server for CANDI LABYRINTH.
//
// Serves the static game/ directory exactly the way the bounty does —
// plain files, no build step, no network beyond this machine — so the
// game can be played and screenshot in a desktop browser before the
// hand-in. Node standard library only.
//
//   node serve.ts            -> http://localhost:8080
//   PORT=9000 node serve.ts  -> http://localhost:9000

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameRoot = join(dirname(fileURLToPath(import.meta.url)), 'game');
const port = Number(process.env.PORT ?? 8080);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
};

// Map a request path onto a file inside game/. Anything that tries to
// climb out of the game root, or that names no file at all, comes back
// as null and the caller answers 404.
function resolveRequest(urlPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const relative = normalize(decoded.replace(/^\/+/, ''));
  if (relative.startsWith('..')) return null;
  return join(gameRoot, relative === '.' ? 'index.html' : relative);
}

const server = createServer(async (req, res) => {
  const path = resolveRequest((req.url ?? '/').split('?')[0]);
  if (path === null) {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
    return;
  }
  try {
    const bytes = await readFile(path);
    res
      .writeHead(200, {
        'content-type': MIME[extname(path).toLowerCase()] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      })
      .end(bytes);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
});

server.listen(port, () => {
  console.log(`candi-labyrinth preview: http://localhost:${port} (serving ${gameRoot})`);
});
