// Builds one over-the-air update: npm run update -- <folder> [base address of the files]
// Writes the files plus update-<platform>-<version>.json, which the Worker hands to installed apps.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const app = path.join(import.meta.dirname, '..'), out = path.resolve(process.argv[2] ?? path.join(app, 'dist/update'));
const base = process.argv[3] ?? 'https://github.com/Jhamal96/download/releases/download/app-latest';
const platform = 'android', built = path.join(app, 'dist/export');
fs.rmSync(built, { recursive: true, force: true });
execFileSync('npx', ['expo', 'export', '--platform', platform, '--output-dir', built], { cwd: app, stdio: 'inherit' });
const config = JSON.parse(execFileSync('npx', ['expo', 'config', '--type', 'public', '--json'], { cwd: app, encoding: 'utf8' }));
const runtimeVersion = config.version; // app.config.ts uses the appVersion policy.
const files = JSON.parse(fs.readFileSync(path.join(built, 'metadata.json'), 'utf8')).fileMetadata[platform];

fs.mkdirSync(out, { recursive: true });
const types = { ttf: 'font/ttf', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', json: 'application/json', xml: 'application/xml' };
function add(file, ext, contentType) {
  const data = fs.readFileSync(path.join(built, file)), hash = crypto.createHash('sha256').update(data).digest('base64url');
  // Expo matches files already inside the APK by this MD5 key, so unchanged fonts are never downloaded again.
  const key = crypto.createHash('md5').update(data).digest('hex'), name = `${key}.${ext}`;
  fs.writeFileSync(path.join(out, name), data);
  return { hash, key, contentType, fileExtension: `.${ext}`, url: `${base}/${name}` };
}
const launchAsset = add(files.bundle, 'bundle', 'application/javascript');
const assets = files.assets.map((a) => add(a.path, a.ext, types[a.ext] ?? 'application/octet-stream'));
const seed = crypto.createHash('sha256').update(JSON.stringify([launchAsset.hash, assets.map((a) => a.hash)])).digest('hex');
const id = [seed.slice(0, 8), seed.slice(8, 12), `4${seed.slice(13, 16)}`, `8${seed.slice(17, 20)}`, seed.slice(20, 32)].join('-');
const manifest = { id, createdAt: new Date().toISOString(), runtimeVersion, launchAsset, assets, metadata: {}, extra: { expoClient: config } };
fs.writeFileSync(path.join(out, `update-${platform}-${runtimeVersion}.json`), JSON.stringify(manifest));
console.log(`Update ${id} for version ${runtimeVersion}: ${assets.length + 1} files in ${out}`);
