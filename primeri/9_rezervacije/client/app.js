const slobodno = document.querySelector('#slobodno');
const forma = document.querySelector('#rezervacija');
const poruka = document.querySelector('#poruka');
const uspori = document.querySelector('#uspori');
let idRezervacije = crypto.randomUUID(); // važi dok ne stigne potvrda
const starost = document.querySelector('#starost');
const osvezi = document.querySelector('#osvezi');
let poslednje = null; // poslednje očitavanje: { slobodno, izmereno }

function prikazi() {
  if (!poslednje) return;
  const proslo = Date.now() - Date.parse(poslednje.izmereno);
  const sekundi = Math.max(0, Math.round(proslo / 1000));
  slobodno.textContent = poslednje.slobodno;
  starost.textContent = `(pre ${sekundi} s)`;
}

function prihvati(podaci) {
  if (poslednje && podaci.izmereno < poslednje.izmereno) return; // starije od prikazanog
  poslednje = podaci;
  prikazi();
}

async function ucitajPolazak() {
  const kasni = uspori.checked ? '?kasni=5000' : '';
  try {
    const odgovor = await fetch('/polazak' + kasni, { signal: AbortSignal.timeout(10000) });
    if (odgovor.ok) prihvati(await odgovor.json());
  } catch {
    // nema odgovora: stari broj ostaje, a njegova starost raste
  }
}

async function rezervisi(dogadjaj) {
  dogadjaj.preventDefault();
  const mesta = Number(new FormData(forma).get('mesta'));
  const kasni = uspori.checked ? '?kasni=5000' : '';
  poruka.textContent = 'Šaljem…';

  try {
    const odgovor = await fetch(`/rezervacije/${idRezervacije}${kasni}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mesta }),
      signal: AbortSignal.timeout(2000),
    });
    const podaci = await odgovor.json();
    if (odgovor.ok) {
      poruka.textContent = `Rezervisano mesta: ${podaci.mesta}.`;
      idRezervacije = crypto.randomUUID(); // sledeći klik je nova rezervacija
    } else {
      poruka.textContent = `Nije rezervisano: ${podaci.greska}.`;
    }
  } catch {
    poruka.textContent = 'Nema odgovora. Klikni ponovo, nećeš rezervisati dvaput.';
  }

  await ucitajPolazak();
}

forma.addEventListener('submit', rezervisi);
osvezi.addEventListener('click', ucitajPolazak);
setInterval(prikazi, 1000); // ne pita server, samo osvežava starost

const veza = document.querySelector('#veza');
const dogadjaji = new EventSource('/dogadjaji');

dogadjaji.onopen = () => { veza.textContent = 'uživo'; };
dogadjaji.onerror = () => { veza.textContent = 'prekinuta'; };
dogadjaji.onmessage = (dogadjaj) => prihvati(JSON.parse(dogadjaj.data));
