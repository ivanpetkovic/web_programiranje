import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

// Maliciozna stranica na drugom site-u: otvoriti je kao http://127.0.0.1:5501
const PORT = 5501;

http.createServer(async (req, res) => {
  const sadrzaj = await fs.readFile(path.join(import.meta.dirname, 'zli.html'));
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(sadrzaj);
}).listen(PORT, () => {
  console.log(`Maliciozna stranica na http://127.0.0.1:${PORT}`);
});
