import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import path from 'node:path';

const app = express();

app.use(cors({
  origin: ['http://localhost:5500'],
  methods: ['GET', 'POST', 'PUT'],
  credentials: true,
}));
app.use(express.static(path.join(import.meta.dirname, '..', 'client')));

const KORISNICI = new Map([
  ['ana', { lozinka: 'ana123', uloga: 'operater' }],
  ['marko', { lozinka: 'marko123', uloga: 'posmatrac' }],
]);
const SESIJE = new Map();
const stanje = { ukljucen: false };

function kljucIzKolacica(req) {
  const kolacic = (req.headers.cookie || '')
    .split(';')
    .map((deo) => deo.trim())
    .find((deo) => deo.startsWith('sesija='));
  return kolacic ? kolacic.slice('sesija='.length) : '';
}

// ---------- middleware: provere ----------

function samoSaDozvoljenogMesta(req, res, next) {
  const origin = req.headers.origin;
  if (origin && origin !== 'http://localhost:3000' && origin !== 'http://localhost:5500') {
    return res.status(403).json({ greska: 'komanda sa nedozvoljene stranice' });
  }
  next();
}

function traziSesiju(req, res, next) {
  const sesija = SESIJE.get(kljucIzKolacica(req));
  if (!sesija) return res.status(401).json({ greska: 'niste prijavljeni' });
  req.sesija = sesija;
  next();
}

function traziOperatera(req, res, next) {
  if (req.sesija.uloga !== 'operater') {
    return res.status(403).json({ greska: 'posmatrač ne sme da menja ventilator' });
  }
  next();
}

function validirajTelo(req, res, next) {
  if (!req.is('application/json')) {
    return res.status(415).json({ greska: 'telo mora biti application/json' });
  }
  if (typeof req.body?.ukljucen !== 'boolean') {
    return res.status(400).json({ greska: 'očekujem { "ukljucen": true ili false }' });
  }
  next();
}

// ---------- rute ----------

app.post('/api/prijava', express.json(), (req, res) => {
  const { korisnik, lozinka } = req.body ?? {};
  const nalog = KORISNICI.get(korisnik);
  if (!nalog || nalog.lozinka !== lozinka) {
    return res.status(401).json({ greska: 'pogrešno ime ili lozinka' });
  }
  const kljuc = crypto.randomBytes(16).toString('hex');
  SESIJE.set(kljuc, { korisnik, uloga: nalog.uloga });
  res.cookie('sesija', kljuc, { httpOnly: true, path: '/', sameSite: 'lax' });
  res.status(204).end();
});

app.get('/api/ja', traziSesiju, (req, res) => res.json(req.sesija));

app.get('/api/soba', (req, res) => res.json(stanje));

app.put('/api/ventilator',
  samoSaDozvoljenogMesta, traziSesiju, traziOperatera, express.json(), validirajTelo,
  (req, res) => {
    stanje.ukljucen = req.body.ukljucen;
    res.json(stanje);
  });

// ---------- greška pri čitanju JSON-a ----------

app.use((greska, req, res, next) => {
  if (greska.type === 'entity.parse.failed') {
    return res.status(400).json({ greska: 'neispravan JSON' });
  }
  res.status(500).json({ greska: 'greška na serveru' });
});

app.listen(3000, () => console.log('Server radi na http://localhost:3000'));
