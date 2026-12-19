import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const PORT = Number(process.env.PORT) || 5500;
const JAVNI = path.join(import.meta.dirname, 'javni');
const TIPOVI = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

http.createServer(async (req, res) => {
  let putanja = new URL(req.url, 'http://localhost').pathname;
  if (putanja === '/') putanja = '/index.html';
  const ime = path.basename(putanja); // samo ime fajla: /../server.js ne izlazi iz javni/
  try {
    const sadrzaj = await fs.readFile(path.join(JAVNI, ime));
    res.writeHead(200, { 'Content-Type': TIPOVI[path.extname(ime)] });
    res.end(sadrzaj);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(PORT, () => {
  console.log(`Stranice na http://localhost:${PORT}`);
});
