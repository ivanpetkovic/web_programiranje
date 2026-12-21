import { t } from "./i18n.js";
import { mermaidFigura } from "./figura.js";
import { bezRucneNumeracije } from "./pitanje-broj.js";
import { dodatakPrikaza, httpKoraka, imeFajla, komandaKoraka } from "./prilog.js";

export {
  ikonaSekcije,
  naslovKoda,
  natpisSekcije,
  STRANE_KODA,
  stranaKoda,
  VRSTE_DISKUSIJE,
  VRSTE_SEKCIJE,
} from "./blokovi/index.js";

const JEZICI = new Set(["html", "css", "text", "javascript", "json", "sql", "typescript", "bash"]);

export function noviIdSekcije() {
  return `s${Math.random().toString(36).slice(2, 10)}`;
}

function oznaka(fabrika, kljuc) {
  return fabrika ? fabrika(kljuc) : noviIdSekcije();
}

function noviBlok(vrsta) {
  const polja = vrsta.polja ? structuredClone(vrsta.polja) : {};
  return { id: noviIdSekcije(), vrsta: vrsta.vrsta, tekst: "", ...polja };
}

function uskladiPolje(korak, polje) {
  if (polje === "diskusija") uskladiDiskusiju(korak);
  else uskladiNasledjenaPolja(korak);
}

export function sastaviBlokove(korak, { id = null, prazne = true, figura = false } = {}) {
  const blokovi = [
    { id: oznaka(id, "tekst"), vrsta: "tekst", tekst: korak?.tekst || "" },
    { id: oznaka(id, "kljucna"), vrsta: "highlight", uloga: "kljucna", tekst: korak?.kljucnaIdeja || "" },
  ];
  const primer = korak?.samostalniPrimer;
  if (!figura && !korak?.putanja && primer && typeof primer === "object" && (prazne || primer.tekst)) {
    blokovi.push({
      id: oznaka(id, "kod"),
      vrsta: "kod",
      jezik: primer.jezik || "text",
      veza: "samostalniPrimer",
      tekst: primer.tekst || "",
      ...(["html", "css"].includes(primer.jezik) ? { strana: "browser" } : {}),
    });
  }
  const dijagram = korak?.dijagram;
  if (!figura && dijagram && typeof dijagram === "object" && (prazne || dijagram.tekst)) {
    blokovi.push({
      id: oznaka(id, "dijagram"),
      vrsta: "dijagram",
      naslov: t("Dijagram"),
      veza: "dijagram",
      tekst: dijagram.tekst || "",
    });
  }
  return blokovi;
}

export function nasledjeniBlokovi(korak) {
  return sastaviBlokove(korak, { prazne: true });
}

function jezikFajla(korak, tekst) {
  // isecakJezik opisuje isečak (npr. "text" za komandu `npm start`); kada
  // kartica prikazuje delić fajla umesto isečka, jezik određuje ekstenzija.
  const prikazujeIsecak = tekst === String(korak?.isecak ?? "");
  const zadat = String(korak?.isecakJezik || "").trim();
  if (prikazujeIsecak && JEZICI.has(zadat)) return zadat;
  const ime = imeFajla(korak?.putanja);
  const ekstenzija = ime.includes(".") ? ime.split(".").pop().toLowerCase() : "";
  const poEkstenziji = {
    html: "html",
    css: "css",
    js: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    ts: "typescript",
    json: "json",
    sql: "sql",
    sh: "bash",
  };
  return poEkstenziji[ekstenzija] || "text";
}

// client/ izvršava browser, server/ izvršava Node. Fajlovi u client/lekcije/ su
// i čist JavaScript i Node primeri, pa im putanja ne govori gde se izvršavaju.
// Relativna adresa u fetch-u radi samo na stranici, i kad korak prati server.
function stranaFajla(putanja, jezik, tekst) {
  if (!["html", "css", "javascript", "typescript"].includes(jezik)) return "";
  if (/\bfetch\(\s*["'`]\//.test(tekst)) return "browser";
  const put = String(putanja || "");
  if (put.startsWith("server/")) return "server";
  if (put.startsWith("client/") && !put.startsWith("client/lekcije/")) return "browser";
  return "";
}

export function blokFajla(korak) {
  if (!korak?.putanja) return null;
  const tekst = String(dodatakPrikaza(korak) ?? "");
  if (!tekst.trim()) return null;
  const blok = {
    id: "fajl",
    vrsta: "kod",
    jezik: jezikFajla(korak, tekst),
    veza: "fajl",
    tekst,
  };
  const naslov = imeFajla(korak.putanja);
  const strana = stranaFajla(korak.putanja, blok.jezik, tekst);
  // Poziv iz browsera nije deo serverskog fajla koji korak prati.
  const izDrugogFajla = strana === "browser" && korak.putanja.startsWith("server/");
  if (naslov && !izDrugogFajla) blok.naslov = naslov;
  if (strana) blok.strana = strana;
  return blok;
}

function saBlokomFajla(korak, blokovi, opcije) {
  if (opcije.fajl === false || opcije.figura) return blokovi;
  if (blokovi.some((blok) => blok?.veza === "fajl")) return blokovi;
  // Korak koji već ima svoj kod ne dobija automatsku karticu fajla:
  // ona bi samo ponovila taj kod spojen u jedan fajl kursa.
  if (blokovi.some((blok) => blok?.vrsta === "kod")) return blokovi;
  const fajl = blokFajla(korak);
  if (!fajl) return blokovi;
  if (blokovi.some((blok) => blok?.vrsta === "kod" && String(blok.tekst ?? "") === fajl.tekst)) return blokovi;
  return [...blokovi, fajl];
}

function blokFigure(korak) {
  const figura = korak?.figura;
  if (!figura || typeof figura !== "object") return null;
  const tekst = mermaidFigura(figura);
  if (!tekst.trim()) return null;
  return {
    id: "figura",
    vrsta: "mermaid",
    naslov: t("Dijagram"),
    veza: "figura",
    tekst,
  };
}

function saBlokomFigure(korak, blokovi) {
  if (blokovi.some((blok) => blok?.veza === "figura")) return blokovi;
  const figura = blokFigure(korak);
  if (!figura) return blokovi;
  return [...blokovi, figura];
}

function blokPriloga(id, naslov, veza, tekst) {
  const telo = String(tekst || "").trim();
  if (!telo) return null;
  return { id, vrsta: "kod", naslov, jezik: "text", veza, tekst: telo };
}

function saPrilozima(korak, blokovi, opcije) {
  if (opcije.fajl === false || opcije.figura || !korak?.putanja) return blokovi;
  let lista = blokovi;
  const dodaj = (blok) => {
    if (!blok) return;
    const vec = lista.some((stavka) => stavka?.veza === blok.veza || (stavka?.vrsta === "kod" && String(stavka.tekst ?? "").trim() === blok.tekst));
    if (!vec) lista = [...lista, blok];
  };
  dodaj(blokPriloga("http", "HTTP", "http", httpKoraka(korak)));
  dodaj(blokPriloga("komanda", t("Komanda"), "komanda", komandaKoraka(korak)));
  return lista;
}

export function blokoviKoraka(korak, opcije = {}) {
  const saFigurom = korak?.figura ? { ...opcije, figura: true } : opcije;
  const osnovni = Array.isArray(korak?.blokovi)
    ? saBlokomFajla(korak, korak.blokovi, saFigurom)
    : saBlokomFajla(korak, sastaviBlokove(korak, {
      id: (kljuc) => `nasledje:${kljuc}`,
      prazne: false,
      ...saFigurom,
    }), saFigurom);
  return saBlokomFigure(korak, saPrilozima(korak, osnovni, saFigurom));
}

function izvorPitalica(korak) {
  if (Array.isArray(korak?.pitalice) && korak.pitalice.length) return korak.pitalice;
  if (korak?.pitalica || (korak?.opcije || []).length) {
    return [{
      pitalica: korak.pitalica || "",
      opcije: korak.opcije || [],
      odgovor: korak.odgovor || "",
      analizaPitalice: korak.analizaPitalice || "",
    }];
  }
  return [];
}

export function sastaviDiskusiju(korak, { id = null } = {}) {
  const blokovi = [];
  if (typeof korak?.prica === "string" && korak.prica.trim()) {
    blokovi.push({
      id: oznaka(id, "prica"),
      vrsta: "tekst",
      veza: "prica",
      tekst: korak.prica,
    });
  }
  izvorPitalica(korak).forEach((pitanje, indeks) => {
    const izbor = Array.isArray(pitanje.opcije) && pitanje.opcije.length > 0;
    const blok = {
      id: oznaka(id, `p${indeks}`),
      vrsta: "pitanje",
      oblik: izbor ? "izbor" : "tekst",
      tekst: pitanje.pitalica || "",
    };
    if (izbor) blok.opcije = structuredClone(pitanje.opcije);
    else if (pitanje.odgovor) blok.odgovor = pitanje.odgovor;
    const analiza = pitanje.analizaPitalice || pitanje.analiza || "";
    if (analiza) blok.analiza = analiza;
    blokovi.push(blok);
  });
  return blokovi;
}

export function diskusijaKoraka(korak) {
  if (Array.isArray(korak?.diskusija)) return korak.diskusija;
  return sastaviDiskusiju(korak, { id: (kljuc) => `nasledje:${kljuc}` });
}

export function materijalizuj(korak, prikazani, polje = "blokovi") {
  if (!korak) return [];
  if (!Array.isArray(korak[polje])) {
    korak[polje] = prikazani || (polje === "diskusija" ? diskusijaKoraka(korak) : blokoviKoraka(korak, { prazne: true }));
  } else if (
    prikazani &&
    prikazani !== korak[polje] &&
    prikazani.some((blok) => blok?.veza === "fajl" || blok?.veza === "figura" || blok?.veza === "http" || blok?.veza === "komanda")
  ) {
    korak[polje] = prikazani;
  }
  return korak[polje];
}

export function uskladiNasledjenaPolja(korak) {
  if (!korak || !Array.isArray(korak.blokovi)) return;
  for (const blok of korak.blokovi) delete blok.minuta;
  const tekst = korak.blokovi.find((blok) => blok.vrsta === "tekst");
  korak.tekst = tekst?.tekst || "";
  const kljucna = korak.blokovi.find((blok) => blok.vrsta === "highlight" && blok.uloga === "kljucna");
  korak.kljucnaIdeja = kljucna?.tekst || "";
  for (const blok of korak.blokovi) {
    if (blok.veza === "samostalniPrimer" && korak.samostalniPrimer) korak.samostalniPrimer.tekst = blok.tekst || "";
    if (blok.veza === "dijagram" && korak.dijagram) korak.dijagram.tekst = blok.tekst || "";
    if (blok.veza === "fajl" || blok.veza === "http" || blok.veza === "komanda") {
      const tekst = blok.tekst || "";
      if (blok.veza === "fajl") {
        if (typeof korak.delic === "string") korak.delic = tekst;
        if (typeof korak.isecak === "string") korak.isecak = tekst;
      } else {
        korak.isecak = tekst;
        if (typeof korak.delic === "string") korak.delic = tekst;
        if (typeof korak.original === "string") korak.original = tekst.endsWith("\n") ? tekst : `${tekst}\n`;
      }
    }
  }
}

export function uskladiDiskusiju(korak) {
  if (!korak || !Array.isArray(korak.diskusija)) return;
  for (const blok of korak.diskusija) delete blok.minuta;
  const prica = korak.diskusija.find((blok) => blok.vrsta === "tekst" && blok.veza === "prica");
  if (prica?.tekst) korak.prica = prica.tekst;
  else delete korak.prica;
  const pitanja = korak.diskusija.filter((blok) => blok.vrsta === "pitanje").map((blok) => {
    blok.tekst = bezRucneNumeracije(blok.tekst || "");
    const pitanje = { pitalica: blok.tekst };
    if (blok.oblik === "izbor" && Array.isArray(blok.opcije)) pitanje.opcije = blok.opcije;
    else if (blok.odgovor) pitanje.odgovor = blok.odgovor;
    if (blok.analiza) pitanje.analizaPitalice = blok.analiza;
    return pitanje;
  });
  if (pitanja.length) korak.pitalice = pitanja;
  else delete korak.pitalice;
  const prva = pitanja[0];
  if (!prva) {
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

export function ubaciSekciju(korak, prikazani, sidroId, vrsta, gde, polje = "blokovi") {
  if (!korak || !vrsta?.vrsta) return "";
  const niz = materijalizuj(korak, prikazani, polje);
  const blok = noviBlok(vrsta);
  const indeks = niz.findIndex((stavka) => stavka.id === sidroId);
  let mesto = niz.length;
  if (indeks >= 0 && gde === "pre") mesto = indeks;
  else if (indeks >= 0 && gde === "posle") mesto = indeks + 1;
  niz.splice(mesto, 0, blok);
  uskladiPolje(korak, polje);
  return blok.id;
}

export function dodajSekciju(korak, vrsta, polje = "blokovi") {
  if (!Array.isArray(korak?.[polje])) {
    materijalizuj(
      korak,
      polje === "diskusija" ? diskusijaKoraka(korak) : blokoviKoraka(korak, { prazne: true }),
      polje
    );
  }
  return ubaciSekciju(korak, korak[polje], null, vrsta, "kraj", polje);
}

export function nadjiSekciju(korak, id, polje = "blokovi") {
  if (!Array.isArray(korak?.[polje])) return null;
  return korak[polje].find((blok) => blok.id === id) || null;
}

export function promeniVrstuSekcije(korak, prikazani, id, vrsta, polje = "blokovi") {
  const niz = materijalizuj(korak, prikazani, polje);
  const blok = niz.find((stavka) => stavka.id === id);
  if (!blok || !vrsta?.vrsta) return -1;
  const tekst = blok.tekst || "";
  const veza = blok.veza;
  const naslov = blok.naslov;
  const analiza = blok.analiza || "";
  const odgovor = blok.odgovor || "";
  for (const kljuc of Object.keys(blok)) delete blok[kljuc];
  Object.assign(blok, noviBlok(vrsta), { id, tekst });
  if (naslov && blok.vrsta === "highlight" && blok.uloga !== "kljucna") blok.naslov = naslov;
  if ((veza === "samostalniPrimer" || veza === "fajl") && blok.vrsta === "kod") blok.veza = veza;
  if (veza === "dijagram" && blok.vrsta === "dijagram") blok.veza = veza;
  if (veza === "figura" && blok.vrsta === "mermaid") blok.veza = veza;
  else if (veza === "figura") delete korak.figura;
  if ((veza === "http" || veza === "komanda") && blok.vrsta === "kod") blok.veza = veza;
  else if (veza === "http" || veza === "komanda") {
    korak.isecak = "";
    if (typeof korak.delic === "string") korak.delic = "";
  }
  if (veza === "prica" && blok.vrsta === "tekst") blok.veza = veza;
  if (blok.vrsta === "pitanje" && analiza) blok.analiza = analiza;
  if (blok.vrsta === "pitanje" && blok.oblik !== "izbor" && odgovor) blok.odgovor = odgovor;
  uskladiPolje(korak, polje);
  return niz.findIndex((stavka) => stavka.id === id);
}

export function spustiSekciju(korak, prikazani, izvorId, ciljId, iznad, polje = "blokovi") {
  const niz = materijalizuj(korak, prikazani, polje);
  const od = niz.findIndex((stavka) => stavka.id === izvorId);
  if (od < 0 || izvorId === ciljId) return -1;
  const [stavka] = niz.splice(od, 1);
  const ka = niz.findIndex((drugi) => drugi.id === ciljId);
  if (ka < 0) {
    niz.splice(od, 0, stavka);
    return -1;
  }
  const mesto = iznad ? ka : ka + 1;
  niz.splice(mesto, 0, stavka);
  uskladiPolje(korak, polje);
  return mesto;
}

export function pomeriSekciju(korak, id, smer, polje = "blokovi") {
  const niz = korak?.[polje];
  if (!Array.isArray(niz)) return -1;
  const indeks = niz.findIndex((blok) => blok.id === id);
  const cilj = indeks + smer;
  if (indeks < 0 || cilj < 0 || cilj >= niz.length) return -1;
  const [stavka] = niz.splice(indeks, 1);
  niz.splice(cilj, 0, stavka);
  uskladiPolje(korak, polje);
  return cilj;
}

export function obrisiSekciju(korak, id, polje = "blokovi") {
  const niz = korak?.[polje];
  if (!Array.isArray(niz)) return -1;
  const indeks = niz.findIndex((blok) => blok.id === id);
  if (indeks < 0) return -1;
  const [obrisan] = niz.splice(indeks, 1);
  if (obrisan?.veza === "fajl") {
    if (typeof korak.delic === "string") korak.delic = "";
    if (typeof korak.isecak === "string") korak.isecak = "";
  }
  if (obrisan?.veza === "figura") delete korak.figura;
  if (obrisan?.veza === "http" || obrisan?.veza === "komanda") {
    korak.isecak = "";
    if (typeof korak.delic === "string") korak.delic = "";
  }
  uskladiPolje(korak, polje);
  return Math.min(indeks, Math.max(0, niz.length - 1));
}

export function tekstSekcija(korak) {
  const nizovi = [korak?.blokovi, korak?.diskusija].filter(Array.isArray);
  return nizovi
    .flat()
    .map((blok) => [blok.naslov, blok.tekst, blok.odgovor].filter(Boolean).join("\n"))
    .filter(Boolean)
    .join("\n");
}
