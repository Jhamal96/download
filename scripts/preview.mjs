// Builds a standalone copy of the site for review: node scripts/preview.mjs <empty folder>
// Same page and code as production, with paths made relative. Merge to main only after the preview is approved.
import fs from 'node:fs';
import path from 'node:path';
const root = path.join(import.meta.dirname, '..');
const out = process.argv[2];
if (!out) throw new Error('Usage: node scripts/preview.mjs <output folder>');
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
const icon = fs.readFileSync(path.join(root, 'worker.js'), 'utf8').match(/"192":\s*"([^"]+)"/)[1];
fs.writeFileSync(path.join(out, 'icon-192.png'), Buffer.from(icon, 'base64'));
fs.copyFileSync(path.join(root, 'public/fonts/inter.woff2'), path.join(out, 'fonts/inter.woff2'));
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  .replace('<link rel="manifest" href="/manifest.webmanifest">\n', '')
  .replace(/if\('serviceWorker' in navigator.*\n/, '')
  .replaceAll('"/icon-192.png"', '"icon-192.png"')
  .replaceAll('/fonts/inter.woff2', 'fonts/inter.woff2')
  .replace('</title>', '</title>\n<meta name="claude:search" content="Preview of a download hub for a family of apps. A landing page with a draggable liquid glass lens over a wall of app icons, an app list with search and platform filters, and a dashboard of builds, sizes and download counts.">'));
