// A stand-in for download.ajdapp.org in tests: the real update code, with files from a local folder.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { appUpdate } from '../../app-updates.mjs';

const port = 8788, folder = path.resolve(process.argv[2]);
http.createServer(async (q, r) => {
  console.log(q.method, q.url);
  const url = new URL(q.url, `http://localhost:${port}`);
  if (url.pathname === '/app-updates/manifest') {
    const answer = await appUpdate(new Request(url, { headers: q.headers }), `http://localhost:${port}/files`);
    r.writeHead(answer.status, Object.fromEntries(answer.headers));
    r.end(await answer.text());
    return;
  }
  const file = path.join(folder, path.basename(url.pathname));
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200); fs.createReadStream(file).pipe(r);
}).listen(port, () => console.log('ready'));
