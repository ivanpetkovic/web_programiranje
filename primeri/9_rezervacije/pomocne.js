import fs from 'node:fs/promises';

export function posaljiJson(res, status, podaci) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(podaci) + '\n'); // novi red, zbog čitljivosti u terminalu
}

export async function procitajJson(req) {
  let tekst = '';
  req.setEncoding('utf8');
  try {
    for await (const deo of req) tekst += deo;
    return JSON.parse(tekst);
  } catch {
    return undefined; // telo nije JSON
  }
}

export async function posaljiFajl(res, ime, tip) {
  const sadrzaj = await fs.readFile(new URL(`client/${ime}`, import.meta.url));
  res.writeHead(200, { 'Content-Type': tip });
  res.end(sadrzaj);
}

export function sacekaj(req) { // ?kasni=5000 → čekaj 5 sekundi
  const upit = new URLSearchParams(req.url.split('?')[1]);
  const ms = Number(upit.get('kasni')) || 0;
  return new Promise((resolve) => setTimeout(resolve, ms));
}
