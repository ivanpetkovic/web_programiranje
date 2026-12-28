import http from 'node:http';
import { posaljiJson, posaljiFajl, procitajJson, sacekaj } from './pomocne.js';

const PORT = Number(process.env.PORT) || 3000;
const polasci = new Map([
  ['NI-NS-1830', { ukupno: 50 }], // Niš – Novi Sad u 18:30
  ['NI-BG-0700', { ukupno: 50 }], // Niš – Beograd u 7:00
]);
const rezervacije = new Map(); // id rezervacije → { polazak, ime, broj }

function slobodnaMesta(polazak, osimId) { // osimId: rezervacija koju ne brojimo
  let slobodno = polasci.get(polazak).ukupno;
  for (const [id, rezervacija] of rezervacije) {
    if (rezervacija.polazak === polazak && id !== osimId) slobodno -= rezervacija.broj;
  }
  return slobodno;
}

function stanjePolaska(polazak) {
  return { slobodno: slobodnaMesta(polazak), vreme: new Date().toISOString() };
}

async function citajPolazak(req, res, polazak) {
  if (!polasci.has(polazak)) return posaljiJson(res, 404, { greska: 'nema tog polaska' });
  const stanje = stanjePolaska(polazak); // mesta brojimo sada
  await sacekaj(req);                    // a odgovor kasni ako piše ?kasni=…
  posaljiJson(res, 200, stanje);
}

function ispravna(podaci) {
  return typeof podaci?.polazak === 'string'
    && typeof podaci.ime === 'string' && podaci.ime !== ''
    && Number.isInteger(podaci.broj) && podaci.broj >= 1
    && Object.keys(podaci).length === 3; // bez nepoznatih polja
}

async function postaviRezervaciju(req, res, id) {
  const podaci = await procitajJson(req);
  if (!ispravna(podaci)) return posaljiJson(res, 400, { greska: 'neispravna rezervacija' });
  if (!polasci.has(podaci.polazak)) return posaljiJson(res, 404, { greska: 'nema tog polaska' });
  const slobodno = slobodnaMesta(podaci.polazak, id); // bez karata koje ova rezervacija već ima
  if (podaci.broj > slobodno) return posaljiJson(res, 409, { greska: 'nema dovoljno mesta', slobodno });

  const postoji = rezervacije.has(id);
  rezervacije.set(id, podaci);
  for (const javi of slusaoci) javi();
  await sacekaj(req); // posao je završen, kasni samo odgovor
  posaljiJson(res, postoji ? 200 : 201, { id, ...podaci });
}

const slusaoci = new Set(); // po jedna funkcija za svaku otvorenu vezu

function otvoriDogadjaje(res, polazak) {
  if (!polasci.has(polazak)) return posaljiJson(res, 404, { greska: 'nema tog polaska' });
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
  const javi = () => res.write(`data: ${JSON.stringify(stanjePolaska(polazak))}\n\n`);
  slusaoci.add(javi);
  res.on('close', () => slusaoci.delete(javi)); // klijent je otišao
  javi(); // odmah pošalji trenutno stanje
}

async function obradi(req, res) {
  const putanja = req.url.split('?')[0];
  const ruta = `${req.method} ${putanja}`;

  if (req.method === 'GET' && putanja.startsWith('/polasci/')) {
    await citajPolazak(req, res, putanja.slice('/polasci/'.length));
  }
  else if (req.method === 'PUT' && putanja.startsWith('/rezervacije/')) {
    await postaviRezervaciju(req, res, putanja.slice('/rezervacije/'.length));
  }
  else if (req.method === 'GET' && putanja.startsWith('/dogadjaji/')) {
    otvoriDogadjaje(res, putanja.slice('/dogadjaji/'.length));
  }
  else if (ruta === 'GET /') await posaljiFajl(res, 'index.html', 'text/html; charset=utf-8');
  else if (ruta === 'GET /app.js') await posaljiFajl(res, 'app.js', 'text/javascript; charset=utf-8');
  else posaljiJson(res, 404, { greska: 'nema te rute' });
}

http.createServer(obradi).listen(PORT, () => {
  console.log(`Karte na http://localhost:${PORT}`);
});
