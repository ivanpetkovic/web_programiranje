import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const PORT = 3000;
const KLIJENT = path.join(import.meta.dirname, 'client');

// ---------- pomoćne funkcije ----------

async function procitajTekst(req) {
  req.setEncoding('utf8'); // delovi stižu kao tekst, ne kao bajtovi
  let tekst = '';
  for await (const deo of req) {
    tekst += deo;
  }
  return tekst;
}

async function procitajJson(req) {
  try {
    return JSON.parse(await procitajTekst(req));
  } catch {
    return null; // neispravan JSON
  }
}

function posaljiJson(res, status, podaci, zaglavlja = {}) {
  if (podaci === undefined) {
    res.writeHead(status, zaglavlja); // npr. 204: bez tela
    res.end();
    return;
  }
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...zaglavlja });
  res.end(JSON.stringify(podaci));
}

const TIPOVI = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

async function posaljiFajl(res, ime) {
  try {
    const sadrzaj = await fs.readFile(path.join(KLIJENT, ime));
    res.writeHead(200, { 'Content-Type': TIPOVI[path.extname(ime)] });
    res.end(sadrzaj);
  } catch {
    posaljiJson(res, 404, { greska: 'Fajl nije pronađen' });
  }
}

// ---------- podaci ----------

const KORISNICI = new Map([
  ['ana', { lozinka: 'ana123', uloga: 'operater' }],
  ['marko', { lozinka: 'marko123', uloga: 'posmatrac' }],
]);

const SESIJE = new Map(); // ključ sesije → { korisnik, uloga }

const stanje = { ukljucen: false };

// ---------- sesija ----------

function kljucIzKolacica(req) {
  const zaglavlje = req.headers.cookie || '';
  const kolacic = zaglavlje
    .split(';')
    .map((deo) => deo.trim())
    .find((deo) => deo.startsWith('sesija='));
  if (!kolacic) return '';
  return kolacic.slice('sesija='.length);
}

function sesijaIzZahteva(req) {
  return SESIJE.get(kljucIzKolacica(req));
}

// ---------- CORS ----------

const DOZVOLJENI = new Set(['http://localhost:5500']);

function cors(req, res) {
  const origin = req.headers.origin;
  if (!DOZVOLJENI.has(origin)) return;
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Vary', 'Origin');
}

function preflight(req, res) {
  res.writeHead(204, {
    'Access-Control-Allow-Methods': 'GET, POST, PUT',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end();
}

// ---------- zaštita od CSRF ----------

const SVOJ_ORIGIN = `http://localhost:${PORT}`;

function komandaSaDozvoljenogMesta(req) {
  const origin = req.headers.origin;
  if (origin === undefined) return true; // nije poslao browser (npr. curl)
  return origin === SVOJ_ORIGIN || DOZVOLJENI.has(origin);
}

function teloJeJson(req) {
  return (req.headers['content-type'] || '').startsWith('application/json');
}

// ---------- rute ----------

async function prijava(req, res) {
  const podaci = await procitajJson(req);
  const nalog = podaci && KORISNICI.get(podaci.korisnik);
  if (!nalog || nalog.lozinka !== podaci.lozinka) {
    posaljiJson(res, 401, { greska: 'pogrešno ime ili lozinka' });
    return;
  }
  const kljuc = crypto.randomBytes(16).toString('hex');
  SESIJE.set(kljuc, { korisnik: podaci.korisnik, uloga: nalog.uloga });
  posaljiJson(res, 204, undefined, {
    'Set-Cookie': `sesija=${kljuc}; HttpOnly; Path=/; SameSite=Lax`,
  });
}

function ja(req, res) {
  const sesija = sesijaIzZahteva(req);
  if (!sesija) {
    posaljiJson(res, 401, { greska: 'niste prijavljeni' });
    return;
  }
  posaljiJson(res, 200, sesija);
}

function soba(req, res) {
  posaljiJson(res, 200, stanje);
}

async function ventilator(req, res) {
  if (!komandaSaDozvoljenogMesta(req)) {
    posaljiJson(res, 403, { greska: 'komanda sa nedozvoljene stranice' });
    return;
  }
  const sesija = sesijaIzZahteva(req);
  if (!sesija) {
    posaljiJson(res, 401, { greska: 'niste prijavljeni' });
    return;
  }
  if (sesija.uloga !== 'operater') {
    posaljiJson(res, 403, { greska: 'posmatrač ne sme da menja ventilator' });
    return;
  }
  if (!teloJeJson(req)) {
    posaljiJson(res, 415, { greska: 'telo mora biti application/json' });
    return;
  }
  const podaci = await procitajJson(req);
  if (typeof podaci?.ukljucen !== 'boolean') {
    posaljiJson(res, 400, { greska: 'očekujem { "ukljucen": true ili false }' });
    return;
  }
  stanje.ukljucen = podaci.ukljucen;
  posaljiJson(res, 200, stanje);
}

// ---------- server ----------

http.createServer((req, res) => {
  const adresa = `http://${req.headers.host}`;
  if (!URL.canParse(req.url, adresa)) return posaljiJson(res, 400, { greska: 'neispravna adresa' });
  const putanja = new URL(req.url, adresa).pathname;
  console.log(req.method, putanja, req.headers.origin || '');

  cors(req, res);
  if (req.method === 'OPTIONS') return preflight(req, res);

  if (req.method === 'GET' && putanja === '/') return posaljiFajl(res, 'index.html');
  if (req.method === 'GET' && putanja === '/app.js') return posaljiFajl(res, 'app.js');
  if (req.method === 'POST' && putanja === '/api/prijava') return prijava(req, res);
  if (req.method === 'GET' && putanja === '/api/ja') return ja(req, res);
  if (req.method === 'GET' && putanja === '/api/soba') return soba(req, res);
  if (req.method === 'PUT' && putanja === '/api/ventilator') return ventilator(req, res);

  posaljiJson(res, 404, { greska: 'Ruta nije pronađena' });
}).listen(PORT, () => {
  console.log(`Server radi na http://localhost:${PORT}`);
});
