import http from 'node:http';
import { kupi, nadjiKarticu, nadjiKupovine, nadjiPoImenu, uplati } from './baza.js';
import { posaljiJson, procitajJson } from './pomocne.js';

const PORT = Number(process.env.PORT) || 3000;

function posaljiKarticu(res, id) {
  const kartica = nadjiKarticu(id);
  if (!kartica) return posaljiJson(res, 404, { greska: 'nema te kartice' });
  posaljiJson(res, 200, kartica);
}

async function uplata(req, res) {
  const { kartica, iznos } = await procitajJson(req); // { kartica: 1, iznos: 200 }
  if (!Number.isInteger(kartica) || !Number.isInteger(iznos) || iznos <= 0) {
    return posaljiJson(res, 400, { greska: 'neispravna uplata' });
  }
  uplati(kartica, iznos);
  posaljiKarticu(res, kartica);
}

const CENE = { supa: 120, rucak: 400 }; // cenu određuje server, a ne klijent
const NEMA_NOVCA = 275; // broj greške u SQLite-u: prekršen CHECK

async function kupovina(req, res) {
  const { kartica, jelo } = await procitajJson(req); // { kartica: 1, jelo: 'rucak' }
  if (!Number.isInteger(kartica) || !Object.hasOwn(CENE, jelo)) {
    return posaljiJson(res, 400, { greska: 'neispravna kupovina' });
  }
  try {
    kupi(kartica, jelo, CENE[jelo]);
  } catch (greska) {
    if (greska.errcode !== NEMA_NOVCA) throw greska;
    return posaljiJson(res, 409, { greska: 'nema dovoljno novca' });
  }
  posaljiJson(res, 201, { kartica, jelo, cena: CENE[jelo] });
}

async function obradi(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const ruta = `${req.method} ${url.pathname}`;

  if (ruta === 'GET /kartica') posaljiKarticu(res, Number(url.searchParams.get('id')));
  else if (ruta === 'GET /pretraga') posaljiJson(res, 200, nadjiPoImenu(url.searchParams.get('ime') ?? ''));
  else if (ruta === 'GET /kupovine') posaljiJson(res, 200, nadjiKupovine(Number(url.searchParams.get('kartica'))));
  else if (ruta === 'POST /kupovine') await kupovina(req, res);
  else if (ruta === 'POST /uplate') await uplata(req, res);
  else posaljiJson(res, 404, { greska: 'nema te rute' });
}

http.createServer((req, res) => {
  obradi(req, res).catch((greska) => {
    console.error(greska.message); // detalj ostaje na serveru
    posaljiJson(res, 500, { greska: 'greška na serveru' });
  });
}).listen(PORT, () => console.log(`Menza na http://localhost:${PORT}`));
