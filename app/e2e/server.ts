// Serves the production build like GitHub Pages: under /mi-academia/, and index.html for unknown paths.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const root = resolve(import.meta.dirname, '../dist/mi-academia/browser');
const base = '/mi-academia/';
const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

if (!readFileSync(join(root, 'index.html'), 'utf8').includes(`<base href="${base}"`)) {
  console.error(`Build first: npm run build -- --base-href ${base}`);
  process.exit(1);
}

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  const file = path.startsWith(base) ? join(root, path.slice(base.length)) : '';
  const found = file.startsWith(root + sep) && existsSync(file) && statSync(file).isFile();
  const served = found ? file : join(root, 'index.html');
  response.writeHead(found || path === base ? 200 : 404, { 'content-type': types[extname(served)] ?? 'application/octet-stream' });
  response.end(readFileSync(served));
}).listen(4300);
