import { t, jezik } from "./i18n.js";
import { uEngleski } from "./kljucevi-kursa.js";
import { oznakaPitanja } from "./pitanje-broj.js";
import { dodajOpciju, oznaciOdgovor, ukloniOpciju } from "./studio.js";
import { ikonica } from "./ikonice.js";
import { samoCitanje } from "./rezim.js";

export function imaParametarUredjivanja(pretraga) {
  return new URLSearchParams(pretraga).get("edit") === "true";
}

export function jeRezimUredjivanja() {
  return imaParametarUredjivanja(location.search);
}

export function kljucPolja(cas, korak, deo) {
  return `${cas}:${korak}:${deo}`;
}

export function primeniSnapshot(dokument, json) {
  const novo = JSON.parse(json);
  for (const k of Object.keys(dokument)) {
    if (!(k in novo)) delete dokument[k];
  }
  Object.assign(dokument, novo);
}

export function napraviIstoriju(dokument, { max = 48 } = {}) {
  let sada = JSON.stringify(dokument);
  const unazad = [];
  const napred = [];

  return {
    mozeUnazad: () => unazad.length > 0,
    mozeNapred: () => napred.length > 0,
    zabeleziPre() {
      unazad.push(sada);
      if (unazad.length > max) unazad.shift();
      napred.length = 0;
    },
    osveziReferencu() {
      sada = JSON.stringify(dokument);
    },
    korakUnazad(cilj) {
      if (!unazad.length) return false;
      napred.push(JSON.stringify(cilj));
      const pre = unazad.pop();
      primeniSnapshot(cilj, pre);
      sada = pre;
      return true;
    },
    korakNapred(cilj) {
      if (!napred.length) return false;
      unazad.push(JSON.stringify(cilj));
      const sledece = napred.pop();
      primeniSnapshot(cilj, sledece);
      sada = sledece;
      return true;
    },
  };
}

export function dugmeUredi(natpis, onClick) {
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "uredi-ikonica";
  dugme.setAttribute("aria-label", natpis);
  const znak = ikonica("pencil");
  if (znak) dugme.append(znak);
  dugme.addEventListener("click", onClick);
  return dugme;
}

export function poljeTeksta(vrednost, { redovi = 3, kod = false, placeholder = "" }, onInput) {
  const polje = document.createElement("textarea");
  polje.rows = redovi;
  polje.value = vrednost ?? "";
  polje.placeholder = placeholder;
  polje.spellcheck = !kod;
  if (kod) polje.className = "kod";
  polje.addEventListener("input", () => onInput(polje.value));
  return polje;
}

export function poljeKratko(vrednost, onInput) {
  const polje = document.createElement("input");
  polje.type = "text";
  polje.value = vrednost ?? "";
  polje.autocomplete = "off";
  polje.addEventListener("input", () => onInput(polje.value));
  return polje;
}

function dugmeRadnje(natpis, klasa, onClick) {
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = klasa;
  dugme.textContent = natpis;
  dugme.addEventListener("click", onClick);
  return dugme;
}

export function napraviEditorTeksta(pocetna, poljeOpcije, { opis }) {
  let nacrt = pocetna ?? "";
  const pocetni = pocetna ?? "";
  const telo = poljeTeksta(pocetna, poljeOpcije, (vrednost) => {
    nacrt = vrednost;
  });
  return {
    telo,
    opis,
    promenjeno: () => nacrt !== pocetni,
    primeni(primeniVrednost) {
      primeniVrednost(nacrt);
    },
    ponisti(primeniVrednost) {
      nacrt = pocetni;
      primeniVrednost(pocetni);
    },
  };
}

export function veziTekst(editor, upisi) {
  return {
    ...editor,
    primeni() {
      editor.primeni(upisi);
    },
    ponisti() {
      editor.ponisti(upisi);
    },
  };
}

export function napraviEditorKratkog(pocetna, { opis }, primeniVrednost) {
  let nacrt = pocetna ?? "";
  const pocetni = pocetna ?? "";
  const telo = poljeKratko(pocetna, (vrednost) => {
    nacrt = vrednost;
  });
  return {
    telo,
    opis,
    promenjeno: () => nacrt !== pocetni,
    primeni() {
      primeniVrednost(nacrt);
    },
    ponisti() {
      nacrt = pocetni;
      primeniVrednost(pocetni);
    },
  };
}

export function omotUredjivog(ctx, id, prikaz, napraviEditor, { umestoOlovke } = {}) {
  const omot = document.createElement("div");
  omot.className = "uredjivi-blok";
  if (!ctx.aktivan) {
    omot.append(...[].concat(prikaz));
    return omot;
  }
  if (ctx.jeOtvoreno(id)) {
    const editor = document.createElement("div");
    editor.className = "uredjivi-editor";
    const info = napraviEditor();
    ctx.prijaviOtvoreno?.(id, info);
    editor.append(info.telo ?? info);
    const radnje = document.createElement("div");
    radnje.className = "uredi-radnje";
    radnje.append(
      dugmeRadnje(t("Otkaži"), "uredi-otkazi", () => {
        void ctx.otkazi?.(id);
      }),
      dugmeRadnje(t("Potvrdi"), "uredi-potvrdi primarno", () => {
        void ctx.potvrdiIzmenu?.(info, id);
      })
    );
    editor.append(radnje);
    omot.append(editor);
    return omot;
  }
  ctx.odjaviOtvoreno?.(id);
  omot.append(...[].concat(prikaz));
  const otvori = () => {
    ctx.otvori(id);
    ctx.osvezi?.();
  };
  const kontrola = umestoOlovke ? umestoOlovke(otvori) : dugmeUredi(t`Uredi: ${id}`, otvori);
  if (kontrola) omot.append(kontrola);
  return omot;
}

export function postaviIsecakKoraka(korak, tekst) {
  korak.isecak = tekst;
  if (typeof korak.delic === "string") korak.delic = tekst;
  if (typeof korak.original === "string") {
    korak.original = tekst.endsWith("\n") ? tekst : `${tekst}\n`;
  }
}

export function postaviSamostalniPrimer(korak, tekst) {
  if (!korak.samostalniPrimer || typeof korak.samostalniPrimer !== "object") {
    korak.samostalniPrimer = { jezik: "text", izolovan: true, tekst };
    return;
  }
  korak.samostalniPrimer.tekst = tekst;
}

export function postaviDijagram(korak, tekst) {
  if (!korak.dijagram || typeof korak.dijagram !== "object") {
    korak.dijagram = { format: "text", tekst };
    return;
  }
  korak.dijagram.tekst = tekst;
}

export function napraviUredjivacOpcija(opcije, { onStruktura } = {}) {
  const omot = document.createElement("div");
  omot.className = "uredi-opcije";

  const osvezi = () => {
    omot.replaceChildren();
    const lista = document.createElement("div");
    lista.className = "uredi-opcije-lista";
    opcije.forEach((opcija, indeks) => {
      const red = document.createElement("div");
      red.className = "uredi-opcija";
      const oznaka = document.createElement("span");
      oznaka.className = "uredi-opcija-kljuc";
      oznaka.textContent = opcija.key || String.fromCharCode(65 + indeks);
      const tekst = poljeKratko(opcija.text, (sadrzaj) => {
        opcija.text = sadrzaj;
      });
      tekst.className = "uredi-opcija-tekst";
      const razlog = poljeTeksta(
        opcija.why,
        { redovi: 2, placeholder: t("Obrazloženje odgovora") },
        (sadrzaj) => {
          opcija.why = sadrzaj;
        }
      );
      razlog.className = "uredi-opcija-why";
      const tacan = document.createElement("label");
      tacan.className = "uredi-opcija-tacan";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `tacan-${omot.dataset.grupa || "kviz"}`;
      radio.checked = Boolean(opcija.ok);
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        oznaciOdgovor(opcije, indeks);
        osvezi();
      });
      tacan.append(radio, document.createTextNode(t(" Tačan")));
      const ukloni = document.createElement("button");
      ukloni.type = "button";
      ukloni.className = "uredi-opcija-ukloni";
      ukloni.textContent = "−";
      ukloni.setAttribute("aria-label", t("Ukloni odgovor"));
      ukloni.disabled = opcije.length <= 2;
      ukloni.addEventListener("click", () => {
        ukloniOpciju(opcije, indeks);
        onStruktura?.();
        osvezi();
      });
      red.append(oznaka, tekst, razlog, tacan, ukloni);
      lista.append(red);
    });
    const dodaj = document.createElement("button");
    dodaj.type = "button";
    dodaj.className = "uredi-opcija-dodaj";
    dodaj.textContent = t("+ Dodaj odgovor");
    dodaj.addEventListener("click", () => {
      dodajOpciju(opcije);
      onStruktura?.();
      osvezi();
    });
    omot.append(lista, dodaj);
  };

  osvezi();
  return omot;
}

export function napraviEditorOpcija(pocetne, { opis = "odgovore" } = {}) {
  const nacrt = structuredClone(pocetne);
  const pocetni = JSON.stringify(pocetne);
  const telo = napraviUredjivacOpcija(nacrt, {});
  return {
    telo,
    opis,
    promenjeno: () => JSON.stringify(nacrt) !== pocetni,
    primeni(cilj) {
      cilj.splice(0, cilj.length, ...structuredClone(nacrt));
    },
    ponisti(cilj) {
      const original = JSON.parse(pocetni);
      nacrt.splice(0, nacrt.length, ...structuredClone(original));
      cilj.splice(0, cilj.length, ...structuredClone(original));
    },
  };
}

export function noviKorak() {
  return { naslov: t("Novi korak"), tekst: "", kljucnaIdeja: "" };
}

export function praznoPitanje() {
  return { pitalica: "", odgovor: "" };
}

export function ubaciKorak(tema, indeks) {
  if (!tema || !Array.isArray(tema.steps)) return -1;
  const mesto = Math.max(0, Math.min(indeks, tema.steps.length));
  tema.steps.splice(mesto, 0, noviKorak());
  return mesto;
}

export function dodajKorakNaKraj(tema) {
  if (!tema?.steps) return -1;
  return ubaciKorak(tema, tema.steps.length);
}

export function obrisiKorak(tema, indeks) {
  if (!tema?.steps || tema.steps.length < 2 || !tema.steps[indeks]) return -1;
  tema.steps.splice(indeks, 1);
  return Math.min(indeks, tema.steps.length - 1);
}

export function pomeriKorak(tema, indeks, smer) {
  if (!tema?.steps || !tema.steps[indeks]) return -1;
  const cilj = indeks + smer;
  if (cilj < 0 || cilj >= tema.steps.length) return -1;
  const [korak] = tema.steps.splice(indeks, 1);
  tema.steps.splice(cilj, 0, korak);
  return cilj;
}

export function obezbediNizPitalica(korak) {
  if (Array.isArray(korak.pitalice)) return korak.pitalice;
  const imaStaro = korak.pitalica || (korak.opcije || []).length || korak.analizaPitalice;
  if (!imaStaro) {
    korak.pitalice = [];
    return korak.pitalice;
  }
  const prva = { pitalica: korak.pitalica || "" };
  if (Array.isArray(korak.opcije) && korak.opcije.length) prva.opcije = korak.opcije;
  if (korak.analizaPitalice) prva.analizaPitalice = korak.analizaPitalice;
  korak.pitalice = [prva];
  return korak.pitalice;
}

export function uskladiPitanjaKoraka(korak) {
  const prva = Array.isArray(korak.pitalice) ? korak.pitalice[0] : null;
  if (!prva) {
    delete korak.pitalice;
    delete korak.pitalica;
    delete korak.opcije;
    delete korak.analizaPitalice;
    return;
  }
  korak.pitalica = prva.pitalica || "";
  if (Array.isArray(prva.opcije) && prva.opcije.length) korak.opcije = prva.opcije;
  else delete korak.opcije;
  if (prva.analizaPitalice) korak.analizaPitalice = prva.analizaPitalice;
  else delete korak.analizaPitalice;
}

export function ubaciPitanje(korak, indeks) {
  const niz = obezbediNizPitalica(korak);
  const mesto = Math.max(0, Math.min(Number.isInteger(indeks) ? indeks : niz.length, niz.length));
  niz.splice(mesto, 0, praznoPitanje());
  uskladiPitanjaKoraka(korak);
  return mesto;
}

export function dodajPitanje(korak) {
  const niz = obezbediNizPitalica(korak);
  return ubaciPitanje(korak, niz.length);
}

export function obrisiPitanje(korak, indeks) {
  const niz = Array.isArray(korak.pitalice) ? korak.pitalice : obezbediNizPitalica(korak);
  if (!niz[indeks]) return -1;
  niz.splice(indeks, 1);
  uskladiPitanjaKoraka(korak);
  const ostalo = korak.pitalice?.length || 0;
  return ostalo ? Math.min(indeks, ostalo - 1) : 0;
}

export function premestiPitanje(korak, indeks, smer) {
  const niz = Array.isArray(korak.pitalice) ? korak.pitalice : obezbediNizPitalica(korak);
  const cilj = indeks + smer;
  if (!niz[indeks] || cilj < 0 || cilj >= niz.length) return -1;
  const [stavka] = niz.splice(indeks, 1);
  niz.splice(cilj, 0, stavka);
  uskladiPitanjaKoraka(korak);
  return cilj;
}

export function znakStanja({ sacuvava, greska, nesacuvano }) {
  if (sacuvava) return { ikona: "loader", natpis: t("Čuvam"), vrsta: "cuva" };
  if (greska) return { ikona: "x", natpis: greska, vrsta: "greska" };
  if (nesacuvano) return { ikona: "circle-dot", natpis: t("Nije sačuvano"), vrsta: "nesacuvano" };
  return { ikona: "check", natpis: t("Sačuvano"), vrsta: "sacuvano" };
}

export function napraviStanjeUredjivanja(dokument) {
  const polja = new Set();
  const istorija = napraviIstoriju(dokument);
  return {
    aktivan: jeRezimUredjivanja(),
    prljavo: false,
    poruka: "",
    greska: "",
    sacuvava: false,
    nesacuvano: false,
    otvoreni: new Map(),
    prijaviOtvoreno(id, info) {
      this.otvoreni.set(id, info);
    },
    odjaviOtvoreno(id) {
      this.otvoreni.delete(id);
    },
    polja,
    istorija,
    jeOtvoreno(id) {
      return polja.has(id);
    },
    otvori(id) {
      polja.add(id);
    },
    zatvori(id) {
      polja.delete(id);
    },
    oznaciPrljavo() {
      this.prljavo = true;
      this.poruka = "";
    },
  };
}

export function porukaOdbijanja(telo, dokument) {
  const detalji = Array.isArray(telo?.detalji)
    ? telo.detalji.map((red) => String(red || "").trim()).filter(Boolean)
    : [];
  if (!detalji.length) return t(String(telo?.greska || "Čuvanje nije uspelo."));
  return detalji.map((red) => objasniPut(red, dokument)).join("\n");
}

const VRSTA_BLOKA = {
  tekst: t("tekst"),
  highlight: t("istaknuto"),
  kod: t("kod"),
  dijagram: t("dijagram"),
  mermaid: t("crtež"),
  struktura: t("strukturni dijagram"),
};

const NAZIV_POLJA = {
  text: t("tekst"),
  why: t("obrazloženje"),
  key: t("oznaka"),
  ok: t("tačno"),
  dodatno: t("dodatno pitanje"),
  dodatniOdgovor: t("odgovor na dodatno"),
  analiza: t("obrazloženje"),
};

function objasniPut(red, dokument) {
  const razdvajanje = red.indexOf(": ");
  if (!red.startsWith("kurs") || razdvajanje < 0) return red;
  const delovi = red.slice(0, razdvajanje).split("/");
  const razlog = prevediRazlog(red.slice(razdvajanje + 2));
  let cvor = dokument;
  let tema = 0;
  let korak = 0;
  let lista = null;
  let blok = null;
  let blokBroj = 0;
  let polje = "";
  const medju = [];
  for (let i = 1; i < delovi.length; i += 1) {
    const kljuc = delovi[i];
    const sledi = delovi[i + 1];
    if (/^\d+$/.test(kljuc)) continue;
    if (/^\d+$/.test(sledi)) {
      const n = Number(sledi);
      const niz = Array.isArray(cvor?.[kljuc]) ? cvor[kljuc] : null;
      const stavka = niz ? niz[n] : undefined;
      if (kljuc === "teme") tema = n + 1;
      else if (kljuc === "steps") korak = n + 1;
      else if (kljuc === "blokovi" || kljuc === "diskusija") {
        lista = niz;
        blok = stavka;
        blokBroj = n + 1;
      } else medju.push(oznakaStavke(kljuc, n, stavka));
      cvor = stavka;
      i += 1;
    } else if (i === delovi.length - 1) {
      polje = kljuc;
      cvor = cvor?.[kljuc];
    } else {
      medju.push(nazivPolja(kljuc));
      cvor = cvor?.[kljuc];
    }
  }
  const mesto = [];
  if (tema) mesto.push(t`Tema ${tema}`);
  if (korak) mesto.push(t`korak ${korak}`);
  if (blokBroj) mesto.push(oznakaBloka(lista, blok, blokBroj, korak));
  mesto.push(...medju);
  return sastaviPoruku(mesto, polje, cvor, razlog);
}

function oznakaBloka(lista, blok, broj, korak) {
  if (blok?.vrsta === "pitanje") {
    const oznaka = brojPitanja(lista, blok, korak);
    return oznaka ? t`pitanje ${oznaka}` : t`pitanje ${broj}`;
  }
  if (blok?.vrsta) return VRSTA_BLOKA[blok.vrsta] || blok.vrsta;
  return `blok ${broj}`;
}

function brojPitanja(lista, blok, korak) {
  if (!Array.isArray(lista)) return "";
  const redni = lista.filter((stavka) => stavka?.vrsta === "pitanje").indexOf(blok);
  if (redni < 0) return "";
  return oznakaPitanja(korak, redni + 1);
}

function oznakaStavke(kljuc, n, stavka) {
  if (kljuc === "opcije") return t`odgovor ${stavka?.key || String.fromCharCode(65 + n)}`;
  return `${nazivPolja(kljuc)} ${n + 1}`;
}

function nazivPolja(ime) {
  return NAZIV_POLJA[ime] || ime;
}

function sastaviPoruku(mesto, polje, vrednost, razlog) {
  const gde = mesto.filter(Boolean).join(", ");
  const ime = polje ? nazivPolja(polje) : "";
  const ima = vrednost !== undefined;
  if (ime && razlog.startsWith(t("vrednost nije dozvoljena")) && ima) {
    return t`${gde}: ${prikazVrednosti(vrednost)} nije dozvoljena vrednost za ${ime}.`;
  }
  if (ime && ima && jesteSkalar(vrednost)) {
    const rec = razlog.endsWith(".") ? razlog.slice(0, -1) : razlog;
    return t`${gde}${gde ? ", " : ""}${ime}: ${rec}, a upisano je ${prikazVrednosti(vrednost)}.`;
  }
  if (ime) return `${gde}${gde ? ", " : ""}${ime}: ${razlog}`;
  return gde ? `${gde}: ${razlog}` : razlog;
}

function jesteSkalar(vrednost) {
  return vrednost === null || ["string", "number", "boolean"].includes(typeof vrednost);
}

function prikazVrednosti(vrednost) {
  if (typeof vrednost === "string") {
    const tekst = vrednost.replace(/\s+/g, " ").trim();
    const kratko = tekst.length > 80 ? `${tekst.slice(0, 77)}…` : tekst;
    return `„${kratko}”`;
  }
  if (typeof vrednost === "number" || typeof vrednost === "boolean") return String(vrednost);
  if (vrednost === null) return "null";
  return Array.isArray(vrednost) ? "niz" : "objekat";
}

export function izvestajGreske({ poruka, zahtev, odgovor, uzrok }) {
  const redovi = [];
  if (poruka) redovi.push(poruka);
  if (zahtev) {
    redovi.push("", `${zahtev.method || "GET"} ${zahtev.url || ""}`);
    for (const [ime, vrednost] of Object.entries(zahtev.headers || {})) redovi.push(`${ime}: ${vrednost}`);
    if (zahtev.body != null) redovi.push("", String(zahtev.body));
  }
  if (odgovor) {
    const status = `HTTP ${odgovor.status}${odgovor.statusText ? ` ${odgovor.statusText}` : ""}`;
    redovi.push("", status);
    for (const [ime, vrednost] of Object.entries(odgovor.headers || {})) redovi.push(`${ime}: ${vrednost}`);
    if (odgovor.body != null) redovi.push("", tekstTela(odgovor.body));
  }
  if (uzrok) redovi.push("", String(uzrok));
  return redovi.join("\n").trim();
}

function tekstTela(telo) {
  const tekst = String(telo);
  try {
    return JSON.stringify(JSON.parse(tekst), null, 2);
  } catch {
    return tekst;
  }
}

function greskaCuvanja(poruka, detalji) {
  const greska = new Error(poruka);
  greska.detalji = detalji;
  return greska;
}

function zaglavljaOdgovora(odgovor) {
  const mapa = {};
  odgovor.headers.forEach((vrednost, ime) => {
    mapa[ime] = vrednost;
  });
  return mapa;
}

export async function sacuvajKursNaServeru(dokument) {
  if (samoCitanje) {
    const poruka = t("Javni sajt je samo za čitanje.");
    throw greskaCuvanja(poruka, poruka);
  }
  const zahtev = {
    method: "PUT",
    url: jezik() === "en" ? "/api/kurs?lang=en" : "/api/kurs",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(uEngleski(dokument)),
  };
  let odgovor;
  try {
    odgovor = await fetch(zahtev.url, {
      method: zahtev.method,
      headers: zahtev.headers,
      body: zahtev.body,
    });
  } catch (uzrok) {
    const poruka = t("Čuvanje nije uspelo.");
    throw greskaCuvanja(poruka, izvestajGreske({
      poruka,
      zahtev,
      uzrok: uzrok?.message || String(uzrok),
    }));
  }
  const tekst = await odgovor.text();
  let telo = {};
  try {
    telo = tekst ? JSON.parse(tekst) : {};
  } catch {
    telo = {};
  }
  if (!odgovor.ok) {
    const poruka = porukaOdbijanja(telo, dokument);
    throw greskaCuvanja(poruka, izvestajGreske({
      poruka,
      zahtev,
      odgovor: {
        status: odgovor.status,
        statusText: odgovor.statusText,
        headers: zaglavljaOdgovora(odgovor),
        body: tekst,
      },
    }));
  }
}

function prevediRazlog(razlog) {
  if (jezik() === "sr") return razlog;
  if (razlog === "vrednost nije dozvoljena.") return t("vrednost nije dozvoljena.");
  let m;
  if ((m = razlog.match(/^očekivan je (.+)\.$/))) return t`očekivan je ${m[1].split(" ili ").map(tip => t(tip)).join(" or ")}.`;
  if ((m = razlog.match(/^očekivano je najmanje (.+)\.$/))) return t`očekivano je najmanje ${m[1]}.`;
  if ((m = razlog.match(/^nedostaje (.+)\.$/))) return t`nedostaje ${m[1]}.`;
  if ((m = razlog.match(/^polje (.+) nije u šemi\.$/))) return t`polje ${m[1]} nije u šemi.`;
  return t(razlog);
}
