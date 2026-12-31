// Builds the app for the browser so a change can be reviewed as an artifact: npm run preview -- <empty folder>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const app = path.join(import.meta.dirname, '..'), out = path.resolve(process.argv[2] ?? path.join(app, 'dist/preview'));
fs.rmSync(path.join(app, 'dist/web'), { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', 'dist/web'], { cwd: app, stdio: 'inherit' });

// An artifact is served from a folder, so paths become relative, and fonts and icons get short names it accepts.
const from = path.join(app, 'dist/web'), files = fs.readdirSync(from, { recursive: true }).filter((f) => fs.statSync(path.join(from, f)).isFile());
fs.mkdirSync(path.join(out, 'files'), { recursive: true });
const names = new Map(files.filter((f) => !f.endsWith('.html') && f !== 'metadata.json').map((f) => [`/${f}`, `files/${path.basename(f).replace(/[^\w.-]/g, '')}`]));
for (const f of files) {
  if (f === 'metadata.json' || (f.endsWith('.html') && f !== 'index.html')) continue;
  const to = path.join(out, names.get(`/${f}`) ?? f);
  if (!/\.(html|js|css)$/.test(f)) { fs.copyFileSync(path.join(from, f), to); continue; }
  let text = fs.readFileSync(path.join(from, f), 'utf8');
  for (const [a, b] of names) text = text.replaceAll(a, b);
  // The router expects to own the address, so pin file paths to the folder first and then start at "/".
  if (f === 'index.html') text = text.replace('<head>', `<head><script>(function(){var b=document.createElement('base');b.href=new URL('.',location.href).href;document.head.prepend(b);try{history.replaceState(null,'','/')}catch(e){}})()</script>`)
    .replace(/<title>.*<\/title>/, '<title>AJD Downloads app</title>\n<meta name="claude:search" content="Preview of a phone and desktop app for downloading a family of apps. Home has a draggable liquid glass lens over a wall of app icons, Apps has search and platform filters, and Dashboard lists builds, sizes and download counts. A floating glass tab bar switches between them.">');
  fs.writeFileSync(to, text);
}
console.log(`Preview ready in ${out}`);
