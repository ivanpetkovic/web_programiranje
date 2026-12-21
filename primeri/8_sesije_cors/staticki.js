import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const PORT = Number(process.env.PORT) || 5500;
const KLIJENT = path.join(import.meta.dirname, 'client');
const TIPOVI = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

http.createServer(async (req, res) => {
  const adresa = `http://${req.headers.host}`;
  if (!URL.canParse(req.url, adresa)) {
    res.writeHead(400);
    res.end();
    return;
  }
  let putanja = new URL(req.url, adresa).pathname;
  if (putanja === '/') putanja = '/index.html';
  const ime = path.basename(putanja); // samo ime fajla: /../server.js ne izlazi iz client/
  try {
    const sadrzaj = await fs.readFile(path.join(KLIJENT, ime));
    res.writeHead(200, { 'Content-Type': TIPOVI[path.extname(ime)] });
    res.end(sadrzaj);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(PORT, () => {
  console.log(`Stranice na http://localhost:${PORT}`);
});
