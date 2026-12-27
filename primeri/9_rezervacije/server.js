import http from 'node:http';
import fs from 'node:fs/promises';

const PORT = Number(process.env.PORT) || 3000;
const UKUPNO = 50;
const rezervacije = new Map(); // id rezervacije → broj mesta
const slusaoci = new Set(); // otvoreni odgovori, po jedan za svaku stranicu
let sledeciId = 1;

function slobodnaMesta() {
  let zauzeto = 0;
  for (const mesta of rezervacije.values()) zauzeto += mesta;
  return UKUPNO - zauzeto;
}

function posaljiJson(res, status, podaci) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(podaci));
}

async function procitajJson(req) {
  let tekst = '';
  req.setEncoding('utf8');
  try {
    for await (const deo of req) {
      if (tekst.length <= 1000) tekst += deo; // predugačko telo ne gomilamo
    }
    return tekst.length <= 1000 ? JSON.parse(tekst) : undefined;
  } catch {
    return undefined; // telo nije JSON ili je veza pukla
  }
}

async function posaljiFajl(res, ime, tip) {
  const sadrzaj = await fs.readFile(new URL(`client/${ime}`, import.meta.url));
  res.writeHead(200, { 'Content-Type': tip });
  res.end(sadrzaj);
}

function sacekaj(req) {
  const upit = new URLSearchParams(req.url.split('?')[1]);
  const ms = Number(upit.get('kasni')) || 0;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ispravna(podaci) {
  if (podaci === null || typeof podaci !== 'object') return false;
  if (Object.keys(podaci).length !== 1) return false; // samo polje mesta
  return Number.isInteger(podaci.mesta) && podaci.mesta >= 1 && podaci.mesta <= 5;
}

function stanjePolaska() {
  return { slobodno: slobodnaMesta(), izmereno: new Date().toISOString() };
}

async function citajPolazak(req, res) {
  const stanje = stanjePolaska(); // izbrojano sada
  await sacekaj(req);             // a stiže kasnije
  posaljiJson(res, 200, stanje);
}

function posaljiDogadjaj(res) {
  res.write(`data: ${JSON.stringify(stanjePolaska())}\n\n`); // write, a ne end
}

function otvoriDogadjaje(res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store',
  });
  slusaoci.add(res);
  res.on('close', () => slusaoci.delete(res)); // stranica je zatvorena
  posaljiDogadjaj(res); // odmah pošalji trenutno stanje
}

function javiPromenu() {
  for (const res of slusaoci) posaljiDogadjaj(res);
}

async function novaRezervacija(req, res) {
  const podaci = await procitajJson(req);
  if (!ispravna(podaci)) {
    posaljiJson(res, 400, { greska: 'mesta mora da bude ceo broj od 1 do 5' });
    return;
  }
  if (podaci.mesta > slobodnaMesta()) {
    posaljiJson(res, 409, { greska: 'nema dovoljno slobodnih mesta' });
    return;
  }

  const id = String(sledeciId++);
  rezervacije.set(id, podaci.mesta);
  javiPromenu();
  await sacekaj(req); // posao je završen, kasni samo odgovor
  posaljiJson(res, 201, { id, mesta: podaci.mesta });
}

async function postaviRezervaciju(req, res, id) {
  const podaci = await procitajJson(req);
  if (!ispravna(podaci)) {
    posaljiJson(res, 400, { greska: 'mesta mora da bude ceo broj od 1 do 5' });
    return;
  }
  const postoji = rezervacije.has(id);
  const ranije = rezervacije.get(id) ?? 0; // mesta koja ova rezervacija već drži
  if (podaci.mesta - ranije > slobodnaMesta()) {
    posaljiJson(res, 409, { greska: 'nema dovoljno slobodnih mesta' });
    return;
  }

  rezervacije.set(id, podaci.mesta);
  javiPromenu();
  await sacekaj(req);
  posaljiJson(res, postoji ? 200 : 201, { id, mesta: podaci.mesta });
}

async function obradi(req, res) {
  const putanja = req.url.split('?')[0];
  const ruta = `${req.method} ${putanja}`;

  if (ruta === 'GET /') await posaljiFajl(res, 'index.html', 'text/html; charset=utf-8');
  else if (ruta === 'GET /app.js') await posaljiFajl(res, 'app.js', 'text/javascript; charset=utf-8');
  else if (ruta === 'GET /polazak') await citajPolazak(req, res);
  else if (ruta === 'POST /rezervacije') await novaRezervacija(req, res);
  else if (req.method === 'PUT' && putanja.startsWith('/rezervacije/')) {
    await postaviRezervaciju(req, res, putanja.slice('/rezervacije/'.length));
  }
  else if (ruta === 'GET /dogadjaji') otvoriDogadjaje(res);
  else posaljiJson(res, 404, { greska: 'nema te rute' });
}

http.createServer(obradi).listen(PORT, () => {
  console.log(`Autobus na http://localhost:${PORT}`);
});
