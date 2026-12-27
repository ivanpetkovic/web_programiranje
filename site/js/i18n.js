import sr from "../locales/sr.json" with { type: "json" };
import en from "../locales/en.json" with { type: "json" };

export const JEZICI = ["sr", "en"];
export const recnici = { sr, en };
export function jezikIz(vrednost) {
  return JEZICI.includes(vrednost) ? vrednost : "sr";
}

export function procitajJezik(skladiste, adresa = "") {
  const izAdrese = new URLSearchParams(adresa).get("lang");
  if (JEZICI.includes(izAdrese)) return izAdrese;
  try {
    const zapis = JSON.parse(skladiste?.getItem("web-programiranje:stanje") || "null");
    return zapis?.verzija === 1 ? jezikIz(zapis.podesavanja?.jezik) : "sr";
  } catch {
    return "sr";
  }
}

let aktivniJezik = "sr";
if (typeof window !== "undefined") {
  let skladiste;
  try { skladiste = window.localStorage; } catch {}
  aktivniJezik = procitajJezik(skladiste, window.location.search);
}
export function jezik() { return aktivniJezik; }

export function prevedi(kljuc, vrednosti = [], lokal = aktivniJezik) {
  const recnik = recnici[jezikIz(lokal)];
  const tekst = Object.hasOwn(recnik, kljuc) ? recnik[kljuc] : Object.hasOwn(sr, kljuc) ? sr[kljuc] : String(kljuc);
  // One pass prevents learner-entered text from becoming a format placeholder.
  return tekst.replace(/\{\{(\d+)\}\}/g, (oznaka, indeks) => indeks < vrednosti.length ? String(vrednosti[indeks]) : oznaka);
}

// Supports both t("label") and t`Step ${n} of ${total}`.
export function t(tekst, ...vrednosti) {
  if (typeof tekst === "string") return prevedi(tekst);
  const kljuc = tekst.reduce((s, deo, i) => s + (i ? `{{${i - 1}}}` : "") + deo, "");
  return prevedi(kljuc, vrednosti);
}

export function prevediGresku(vrednost) {
  const tekst = String(vrednost ?? "");
  let m;
  if ((m = tekst.match(/^(.+) nije definisano$/))) return t`${m[1]} nije definisano`;
  if ((m = tekst.match(/^Nije definisano: (.+)$/))) return t`Nije definisano: ${m[1]}`;
  if ((m = tekst.match(/^(\S+) ne izvozi: (.+)$/))) return t`${m[1]} ne izvozi: ${m[2]}`;
  return t(tekst);
}

export function lokalizujStaticki(koren) {
  if (!koren) return;
  const walker = koren.ownerDocument?.createTreeWalker(koren, 4) || koren.createTreeWalker(koren.documentElement, 4);
  while (walker.nextNode()) {
    const cvor = walker.currentNode;
    if (cvor.parentElement?.closest("script, style, pre, code, textarea")) continue;
    const tekst = cvor.nodeValue.trim();
    if (Object.hasOwn(sr, tekst)) cvor.nodeValue = cvor.nodeValue.replace(tekst, t(tekst));
  }
  for (const cvor of koren.querySelectorAll("[aria-label], [placeholder], [title], [alt]")) {
    for (const ime of ["aria-label", "placeholder", "title", "alt"]) {
      const vrednost = cvor.getAttribute(ime);
      if (vrednost && Object.hasOwn(sr, vrednost)) cvor.setAttribute(ime, t(vrednost));
    }
  }
}

// Reload gives all modules, quiz state, exports and accessible labels one locale.
// The URL also carries the choice when browser storage rejects writes.
export function promeniJezik(novi, lokalno, lokacija = window.location) {
  novi = jezikIz(novi);
  lokalno.promeni(stanje => ({ ...stanje, podesavanja: { ...stanje.podesavanja, jezik: novi } }));
  const adresa = new URL(lokacija.href);
  adresa.searchParams.set("lang", novi);
  lokacija.assign(adresa.href);
}

if (typeof document !== "undefined") {
  document.documentElement.lang = aktivniJezik;
  lokalizujStaticki(document);
}
