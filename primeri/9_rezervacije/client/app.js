const POLAZAK = 'NI-NS-1830';
const slobodno = document.querySelector('#slobodno');
const osvezi = document.querySelector('#osvezi');
const forma = document.querySelector('#rezervacija');
const poruka = document.querySelector('#poruka');
let idRezervacije = crypto.randomUUID(); // važi dok ne stigne potvrda
let poslednje = null; // najnovije stanje: { slobodno, vreme }

function prihvati(stanje) {
  if (poslednje && stanje.vreme < poslednje.vreme) return; // starije od prikazanog
  poslednje = stanje;
  slobodno.textContent = stanje.slobodno;
}

async function ucitajPolazak() {
  const odgovor = await fetch(`/polasci/${POLAZAK}`);
  prihvati(await odgovor.json());
}

async function rezervisi(dogadjaj) {
  dogadjaj.preventDefault(); // bez ovoga bi browser napustio stranicu
  const polja = new FormData(forma);
  const rezervacija = {
    polazak: POLAZAK,
    ime: polja.get('ime'),
    broj: Number(polja.get('broj')), // iz forme stiže tekst
  };
  poruka.textContent = 'Šaljem…';

  try {
    const odgovor = await fetch(`/rezervacije/${idRezervacije}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rezervacija),
      signal: AbortSignal.timeout(2000), // isto što i curl -m 2
    });
    const podaci = await odgovor.json();
    if (odgovor.ok) {
      poruka.textContent = `Rezervisano: ${podaci.ime}, karata: ${podaci.broj}.`;
      idRezervacije = crypto.randomUUID(); // sledeći klik je nova rezervacija
    } else {
      poruka.textContent = `Odbijeno: ${podaci.greska}.`;
    }
  } catch {
    poruka.textContent = 'Nema odgovora. Klikni ponovo, nećeš rezervisati dvaput.';
  }

  await ucitajPolazak();
}

forma.addEventListener('submit', rezervisi);
osvezi.addEventListener('click', ucitajPolazak);
const dogadjaji = new EventSource(`/dogadjaji/${POLAZAK}`);
dogadjaji.onmessage = (dogadjaj) => prihvati(JSON.parse(dogadjaj.data));
