import http from 'node:http';
import { posaljiJson, posaljiFajl, procitajJson, sacekaj } from './pomocne.js';

const PORT = Number(process.env.PORT) || 3000;
const UKUPNO = 50;
const rezervacije = new Map(); // id rezervacije → ime putnika

function slobodnaMesta() {
  return UKUPNO - rezervacije.size;
}

function ispravna(podaci) {
  return typeof podaci?.ime === 'string'
    && podaci.ime !== ''
    && Object.keys(podaci).length === 1; // samo polje ime
}

function stanjePolaska() {
  return { slobodno: slobodnaMesta(), izmereno: new Date().toISOString() };
}

async function citajPolazak(req, res) {
  const stanje = stanjePolaska(); // izbrojano sada
  await sacekaj(req);             // odlaže samo ako piše ?kasni=…
  posaljiJson(res, 200, stanje);
}

async function postaviRezervaciju(req, res, id) {
  const podaci = await procitajJson(req);
  if (!ispravna(podaci)) return posaljiJson(res, 400, { greska: 'telo mora da ima samo ime' });
  const postoji = rezervacije.has(id);
  if (!postoji && slobodnaMesta() === 0) return posaljiJson(res, 409, { greska: 'nema slobodnih mesta' });

  rezervacije.set(id, podaci.ime);
  await sacekaj(req);
  posaljiJson(res, postoji ? 200 : 201, { id, ime: podaci.ime });
}

async function obradi(req, res) {
  const putanja = req.url.split('?')[0];
  const ruta = `${req.method} ${putanja}`;

  if (ruta === 'GET /') await posaljiFajl(res, 'index.html', 'text/html; charset=utf-8');
  else if (ruta === 'GET /app.js') await posaljiFajl(res, 'app.js', 'text/javascript; charset=utf-8');
  else if (ruta === 'GET /polazak') await citajPolazak(req, res);
  else if (req.method === 'PUT' && putanja.startsWith('/rezervacije/')) {
    await postaviRezervaciju(req, res, putanja.slice('/rezervacije/'.length));
  }
  else posaljiJson(res, 404, { greska: 'nema te rute' });
}

http.createServer(obradi).listen(PORT, () => {
  console.log(`Autobus na http://localhost:${PORT}`);
});
