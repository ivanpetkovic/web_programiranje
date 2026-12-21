const API = 'http://localhost:3000';

const forma = document.querySelector('#prijava');
const ko = document.querySelector('#ko');
const ventilator = document.querySelector('#ventilator');
const komande = document.querySelector('#komande');
const poruka = document.querySelector('#poruka');

function prikaziStanje(stanje) {
  ventilator.textContent = stanje.ukljucen ? 'uključen' : 'isključen';
}

async function ucitajSobu() {
  const odgovor = await fetch(`${API}/api/soba`, { credentials: 'include' });
  prikaziStanje(await odgovor.json());
}

async function ucitajKoSam() {
  const odgovor = await fetch(`${API}/api/ja`, { credentials: 'include' });
  if (odgovor.status === 401) {
    ko.textContent = 'Niste prijavljeni.';
    komande.hidden = true;
    return;
  }
  const { korisnik, uloga } = await odgovor.json();
  ko.textContent = `Prijavljeni ste kao ${korisnik} (${uloga}).`;
  komande.hidden = uloga !== 'operater';
}

forma.addEventListener('submit', async (dogadjaj) => {
  dogadjaj.preventDefault();
  const podaci = Object.fromEntries(new FormData(forma));
  const odgovor = await fetch(`${API}/api/prijava`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(podaci),
  });
  if (odgovor.status === 401) {
    poruka.textContent = 'Pogrešno ime ili lozinka.';
    return;
  }
  poruka.textContent = '';
  await ucitajKoSam();
});

async function posaljiKomandu(ukljucen) {
  const odgovor = await fetch(`${API}/api/ventilator`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ukljucen }),
  });
  const telo = await odgovor.json();
  if (!odgovor.ok) {
    poruka.textContent = `${odgovor.status}: ${telo.greska}`;
    return;
  }
  poruka.textContent = '';
  prikaziStanje(telo);
}

document.querySelector('#ukljuci').addEventListener('click', () => posaljiKomandu(true));
document.querySelector('#iskljuci').addEventListener('click', () => posaljiKomandu(false));

ucitajSobu();
ucitajKoSam();
