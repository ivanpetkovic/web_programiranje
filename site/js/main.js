import { t, jezik, promeniJezik, prevediGresku } from "./i18n.js";
import { napraviPogled, postaviPogled } from "./cm-editor.js";
import { popuniKod } from "./sintaksa.js";
import { izEngleskog } from "./kljucevi-kursa.js";
import { dokument, lectures, osveziLekcije, putanjaAseta, sirovaTema, siroviKorak } from "./lectures.js";
import { bezRucneNumeracije, oznakaPitanja } from "./pitanje-broj.js";
import {
  jeRezimUredjivanja,
  kljucPolja,
  napraviEditorKratkog,
  napraviEditorOpcija,
  napraviEditorTeksta,
  veziTekst,
  napraviStanjeUredjivanja,
  obrisiKorak,
  pomeriKorak,
  omotUredjivog,
  dugmeUredi,
  poljeKratko,
  poljeTeksta,
  sacuvajKursNaServeru,
  ubaciKorak,
  dodajKorakNaKraj,
  znakStanja,
} from "./uredi-sadrzaj.js";
import { napraviPadajucu } from "./padajuca.js";
import {
  VRSTE_DISKUSIJE,
  VRSTE_SEKCIJE,
  blokoviKoraka,
  diskusijaKoraka,
  ikonaSekcije,
  materijalizuj,
  naslovKoda,
  natpisSekcije,
  obrisiSekciju,
  promeniVrstuSekcije,
  spustiSekciju,
  ubaciSekciju,
  uskladiDiskusiju,
  uskladiNasledjenaPolja,
} from "./blokovi-lekcije.js";
import { pomeriTemu, ucitajKurs } from "./model.js";
import { lekcijePojma, pojmoviIzTeksta, poljaPojma, predlozi } from "./recnik.js";
import { deloviReda } from "./proza.js";
import { PORUKA, modulPoZahtevu, porukaKonzole, sklopiDokument, trajanjeLopatica, ubaciMostKonzole } from "./pregled.js";
import { procitajRadne, serverTabVidljiv, tekstPrikaza, upisiRadnu } from "./radna.js";
import { adresaPregleda, izborFajla, popunaKoraka, prikaziIzlaz, rasporedBiraca } from "./birac.js";
import { dopunaMesta, procitajMesto, sastaviMesto } from "./adresa.js";
import { nacrtajFiguru } from "./crtez.js";
import { mermaidFigura } from "./figura.js";
import { blokoviTeksta, imaMermaid, nacrtajMermaid, osveziMermaid } from "./mermaid.js";
import { svgRasporeda } from "./proto-dijagram.js";
import { modelStrukture, svgStrukture } from "./struktura-crtez.js";
import {
  htmlKoraka,
  htmlTeme,
  imeIzvoza,
  izvorMermaida,
  markdownKoraka,
  markdownTeme,
  preuzmiTekst,
  stampajHtml,
} from "./izvoz.js";
import { blokoviProze } from "./proza.js";
import { potez, praznoStanje, prikaz as prikazDiskusije } from "./diskusija.js";
import { PODRAZUMEVANI_PRIMER, kljucRadne, pocetniFajl, primeniPrimer } from "./primer.js";
import { fajloviStrane, stabloDo } from "./stablo.js";
import { fajloviKorakaLekcije, jeTemaLekcije, prikazLekcije, resiLekciju, stranaLekcije, temaZaFajl, temeLekcija } from "./teme-lekcija.js";
import { praznaSesija, primeni } from "./verzija.js";
import { prihvatiOcitavanje } from "./svezina.js";
import { bezServera, samoCitanje } from "./rezim.js";
import { ikonica, ucitajIkonice } from "./ikonice.js";
import { napraviBeleske } from "./beleske.js";
import { napraviKviz } from "./kviz.js";
import { TEME_KODA, temaKodaIz } from "./teme-koda.js";
import {
  napraviStanje,
  SKALE_FONTA,
  postaviPaletu,
  postaviPodesavanje,
  poslednjiKorak,
  vidjeniKoraci,
  zabeleziKorak,
  zabeleziUvod,
} from "./lokalno-stanje.js";
import { napraviTrakuCasa } from "./traka-casa.js";
import { PALETE_SAJTA, nacrtajOdeljke, napraviOpcije, napraviPrviIzbor } from "./opcije.js";

const nav = document.querySelector("#nav");
const navPreklop = document.querySelector("#nav-preklop");
const mobilZavesa = document.querySelector("#mobil-zavesa");
const mobilFooter = document.querySelector("#mobil-footer");
const mobilFtPodesavanja = document.querySelector("#mobil-ft-podesavanja");
const mobilFtPretraga = document.querySelector("#mobil-ft-pretraga");
const mobilFtTema = document.querySelector("#mobil-ft-tema");
const mobilNavTraka = document.querySelector("#mobil-nav-traka");
const mobilNavRed = document.querySelector("#mobil-nav-red");
const mobilNavPrekidac = document.querySelector("#mobil-nav-prekidac");
const mobilNedPad = document.querySelector("#mobil-ned-pad");
const mobilNedSheet = document.querySelector("#mobil-ned-sheet");
const mobilNedLista = document.querySelector("#mobil-ned-lista");
const mobilKorSheet = document.querySelector("#mobil-kor-sheet");
const mobilKorLista = document.querySelector("#mobil-kor-lista");
const mobilKorSredina = document.querySelector("#mobil-kor-sredina");
const mobilPodesavanja = document.querySelector("#mobil-podesavanja");
const mobilOpcijeMesto = document.querySelector("#mobil-opcije-mesto");
const mobilPretraga = document.querySelector("#mobil-pretraga");
const mobilPretragaMesto = document.querySelector("#mobil-pretraga-mesto");
const mobilGradivoZaglavlje = document.querySelector("#mobil-gradivo-zaglavlje");
const searchForm = document.querySelector("#search-form");
const searchFormRoditelj = searchForm?.parentElement;
const koraciPanel = document.querySelector("#sekcija-koraci");
const casEl = document.querySelector("#cas");
const biracMesto = document.querySelector("#birac-mesto");
const naslovCasa = document.querySelector("#naslov-casa");
let posmatracBiraca = null;
const diskusijaMesto = document.querySelector("#sekcija-diskusija");
const podela = document.querySelector("#podela");
const traka = document.querySelector("#traka");
const q = document.querySelector("#q");
const tooltip = document.querySelector("#tooltip");
const typeahead = document.querySelector("#typeahead");
const displejMasina = document.querySelector("#displej-masina");
const sobaMasina = document.querySelector("#soba-masina");
const procitaj = document.querySelector("#procitaj");
const polling = document.querySelector("#polling");
const svezina = document.querySelector("#svezina");
const prag = document.querySelector("#prag");
const stanjeCitanja = document.querySelector("#stanje-citanja");
const istorija = document.querySelector("#istorija");
const blades = document.querySelector("#blades");
const kabl = document.querySelector("#kabl");
const sesije = document.querySelector("#sesije");
const kutijaMsg = document.querySelector("#kutija-msg");
const editorDom = document.querySelector("#editor");
const editorErr = document.querySelector("#editor-err");
const editorNapomena = document.querySelector("#editor-napomena");
const putanja = document.querySelector("#putanja");
const tree = document.querySelector("#tree");
const tabFront = document.querySelector("#tab-front");
const tabBack = document.querySelector("#tab-back");
const starost = document.querySelector("#starost");
const pregledStrana = document.querySelector("#pregled-strana");
const konzolaZapisi = document.querySelector("#pregled-konzola-zapisi");
const konzolaPrazno = document.querySelector("#pregled-konzola-prazno");
const konzolaTelo = document.querySelector(".pregled-konzola-telo");
const otvoreniPojmovi = new Set();
const otvoreneTeme = new Set();
const sklopljeneTeme = new Set();
const izborKoraka = new Map();
const lokalno = napraviStanje(localStorage);
if (lokalno.stanje().podesavanja.jezik !== jezik()) {
  lokalno.promeni(stanje => postaviPodesavanje(stanje, "jezik", jezik()));
}
const urediSadrzaj = napraviStanjeUredjivanja(dokument);
let pojmovi = [];
let aktivnaDefinicija = null;
let typeaheadIndeks = -1;
let sidroNava = 0;


function modPredavanja() {
  return document.documentElement.dataset.mod !== "samostalni";
}

function podrazumevaniDeo() {
  return modPredavanja() ? "diskusija" : "koraci";
}

function skalaFonta() {
  const vrednost = document.documentElement.style.getPropertyValue("--skala-fonta").trim();
  return SKALE_FONTA.includes(vrednost) ? vrednost : "1";
}

function sakrijPanelSelekcije() {
  if (!modPredavanja()) return;
  zatvoriMobilNav();
  zatvoriMobilIzborSheetove();
}

let cas = 1;
let uvod = false;
let deo = podrazumevaniDeo();
const blokPoMestu = new Map();
let fajlIzAdrese = "";
let drzaniFajl = "";
let fokusIzAdrese = null;
let cekajFokus = false;
let stranicaSpremna = false;
let izHasha = false;
let poslednjaNavigacija = null;
let pisemAdresu = false;
let navOtvoren = true;
let profilOtvoren = false;
let pretragaOtvorena = false;
let nedSheetOtvoren = false;
let korSheetOtvoren = false;
let mobilNavPrisilno = false;
const MOBIL_SKROL_PRAG = 28;
let skrolSidroTajmer = 0;
let dodirKoraka = null;
let dodirTeme = null;
let dodirSheet = null;
let animKoraka = 0;
let animTeme = 0;
let udeoEditora = 72;
const korakPoCasu = new Map();
const rezervaPoCasu = new Map();
const diskusije = new Map();
const objasnjenjePoKoraku = new Map();
let pollId = 0;
let poslednjiTrenutak = null;
let upisRedni = 0;
let bloboviPregleda = [];
let konzolaGeneracija = 0;
const KONZOLA_REDOVA = 200;
const poslato = { takt: false, uloge: false, baza: false };
let dovod = null;
let sesija = praznaSesija(procitajRadne(localStorage));
let stranaModa = "client";
let stranaRucno = false;
let primerId = PODRAZUMEVANI_PRIMER;
let stanjePrimera = null;
let temeLekcijaSpisak = temeLekcija(lectures);
let spisakPrimera = [{ id: PODRAZUMEVANI_PRIMER, naslov: t("Kontrolna soba") }, ...temeLekcijaSpisak];
let poslednjiFokusKoraka = "";
let primerZahtev = 0;
let meniPrimera = 0;
const sacuvaniPrimeri = new Map();
let prikazaniTekst = "";
let pogled = null;
let displejMasine = {
  crtaj(vrednost) {
    displejMasina.textContent = String(vrednost);
  },
};

function saIkonom(el, ime, tekst) {
  el.replaceChildren();
  const znak = ikonica(ime);
  if (znak) el.append(znak);
  if (tekst) el.append(document.createTextNode(tekst));
}

function ikonaOdgovora(otkriveno, izabran, opt) {
  if (otkriveno && opt.ok) return ikonica("check-circle");
  if (!otkriveno && opt.key === izabran) return ikonica("circle-dot");
  return ikonica("circle");
}

function popuniStalneIkonice() {
  for (const slot of document.querySelectorAll("[data-ikona]")) {
    if (slot.querySelector(".ikona")) continue;
    const znak = ikonica(slot.dataset.ikona);
    if (!znak) continue;
    if (slot.classList.contains("ikona-slot")) slot.replaceChildren(znak);
    else slot.prepend(znak);
  }
  saIkonom(document.querySelector("#tab-koraci"), "file-text", t("Gradivo"));
  saIkonom(document.querySelector("#tab-diskusija"), "messages-square", t("Diskusija"));
  saIkonom(document.querySelector("#tab-editor"), "code-xml", t("Editor"));
  if (mobilFtTema) saIkonom(mobilFtTema, "calendar-days", t("Tema"));
  if (mobilFtPretraga) saIkonom(mobilFtPretraga, "search", t("Pretraga"));
  if (mobilFtPodesavanja) saIkonom(mobilFtPodesavanja, "menu", t("Podešavanja"));
  osveziOpcije();
}

function lecture() {
  return lectures.find((item) => item.n === cas);
}

function indeksKoraka() {
  if (korakPoCasu.has(cas)) return korakPoCasu.get(cas);
  const item = lecture();
  const poslednji = poslednjiKorak(lokalno.stanje(), cas);
  return item && poslednji < item.steps.length ? poslednji : 0;
}

function trenutniIndeks() {
  const item = lecture();
  if (!item?.steps.length) return 0;
  return Math.min(Math.max(0, indeksKoraka()), item.steps.length - 1);
}

function mestoBloka(indeks = trenutniIndeks(), ime = deo) {
  return `${cas}:${indeks}:${ime}`;
}

function trenutniFajl() {
  if (drzaniFajl) return drzaniFajl;
  if (primerAktivan() && jeTemaLekcije(primerId)) {
    const put = stanjePrimera.otvoreno;
    if (!put) return "";
    if (put.startsWith("lekcije/")) return `${stranaLekcije(primerId)}/${prikazLekcije(put, stranaLekcije(primerId))}`;
    return `${stanjePrimera.strana || "client"}/${put}`;
  }
  if (primerAktivan()) return stanjePrimera.otvoreno ? `primeri/${stanjePrimera.id}/${stanjePrimera.otvoreno}` : "";
  const put = sesija.otvoreno[sesija.strana];
  return put ? `${sesija.strana}/${put}` : "";
}

function trenutnoMesto() {
  if (uvod) return { uvod: true };
  const korak = trenutniIndeks();
  const blok = deo === "editor" ? null : blokPoMestu.get(mestoBloka(korak, deo)) || null;
  const fajl = deo === "editor" ? trenutniFajl() || null : null;
  return { uvod: false, cas, korak, deo, blok, fajl };
}

function hashOdgovara(hash, mesto) {
  return JSON.stringify(procitajMesto(hash)) === JSON.stringify(procitajMesto(sastaviMesto(mesto)));
}

function korenSajta() {
  const put = new URL("../", import.meta.url).pathname;
  if (put === `/`) return "";
  return put.endsWith(`/`) ? put.slice(0, -1) : put;
}

function relativnaPutanja() {
  const koren = korenSajta();
  const put = location.pathname;
  if (koren && (put === koren || put.startsWith(`${koren}/`))) return put.slice(koren.length) || `/`;
  return put || `/`;
}

function hesJeMesto() {
  const mesto = procitajMesto(location.hash);
  return mesto.vrsta === "cas" || mesto.vrsta === "uvod";
}

function zapisAdrese() {
  if (location.hash && hesJeMesto()) return location.hash;
  return relativnaPutanja();
}

function kljucNavigacije(mesto) {
  if (mesto.uvod) return "uvod";
  const fajl = mesto.deo === "editor" ? mesto.fajl || "" : "";
  return `${mesto.cas}:${mesto.korak}:${mesto.deo}:${fajl}`;
}

function uskladiAdresu() {
  if (pisemAdresu) return;
  const mesto = trenutnoMesto();
  const put = sastaviMesto(mesto);
  const nav = kljucNavigacije(mesto);
  const navigacija = poslednjaNavigacija !== null && poslednjaNavigacija !== nav;
  poslednjaNavigacija = nav;
  if (!hesJeMesto() && hashOdgovara(relativnaPutanja(), mesto)) return;
  const url = `${korenSajta()}${put}${location.search}${hesJeMesto() ? "" : location.hash}`;
  pisemAdresu = true;
  try {
    if (navigacija && !dopunaMesta(zapisAdrese(), mesto)) history.pushState(null, "", url);
    else history.replaceState(null, "", url);
  } finally {
    pisemAdresu = false;
  }
}

function zapamtiBlok(blok) {
  if (!blok || uvod || deo === "editor") return;
  const id = blok.dataset.id;
  if (!id) return;
  const sekcija = blok.closest("#sekcija-koraci, #sekcija-diskusija");
  if (!sekcija) return;
  const ime = sekcija.id === "sekcija-diskusija" ? "diskusija" : "koraci";
  if (ime !== deo) return;
  const kljuc = mestoBloka(trenutniIndeks(), ime);
  if (blokPoMestu.get(kljuc) === id) return;
  blokPoMestu.set(kljuc, id);
  cekajFokus = false;
  fokusIzAdrese = null;
  uskladiAdresu();
}

function fokusirajBlok(id) {
  const koren = deo === "diskusija" ? diskusijaMesto : deo === "koraci" ? koraciPanel : null;
  if (!koren || !id) return false;
  const blok = koren.querySelector(`.sekcija-lekcije[data-id="${CSS.escape(id)}"]`);
  if (!blok) return false;
  if (!blok.hasAttribute("tabindex")) blok.tabIndex = -1;
  blok.scrollIntoView({ block: "nearest" });
  blok.focus({ preventScroll: true });
  return true;
}

function vratiFokusBloka() {
  if (!fokusIzAdrese || uvod || fokusIzAdrese.deo !== deo) {
    fokusIzAdrese = null;
    return;
  }
  const id = fokusIzAdrese.blok;
  fokusIzAdrese = null;
  if (!fokusirajBlok(id)) blokPoMestu.delete(mestoBloka());
}

function primeniFajlIzAdrese(putanja) {
  if (!putanja || deo !== "editor") return;
  if (putanja.startsWith("primeri/")) {
    const delovi = putanja.split("/");
    const id = delovi[1];
    const relativan = delovi.slice(2).join("/");
    if (!id) return;
    drzaniFajl = putanja;
    void izaberiPrimer(id).then(() => {
      drzaniFajl = "";
      if (deo === "editor" && relativan && stanjePrimera?.putanje?.includes(relativen) && stanjePrimera.otvoreno !== relativan) {
        primeniDogadaj({ tip: "otvori", put: relativan });
      }
      uskladiAdresu();
    });
    return;
  }
  if (putanja.endsWith(".js")) {
    const reseno = resiLekciju(temeLekcijaSpisak, putanja, `tema-${cas}`);
    if (reseno) {
      otvoriPrimerTeme(reseno.tema, reseno.put, { strana: stranaLekcije(reseno.tema.id), zapamti: true, zakljucaj: true, korak: true });
      return;
    }
  }
  if (jeTemaLekcije(primerId) && stanjePrimera?.poStrani && (putanja === "client/index.html" || putanja.startsWith("client/css/"))) {
    const rel = putanja.slice("client/".length);
    if ((stanjePrimera.poStrani.client || []).includes(rel)) {
      if (stanjePrimera.strana !== "client") prikaziStranuTeme("client");
      if (stanjePrimera.otvoreno !== rel) primeniDogadaj({ tip: "otvori", put: rel });
      return;
    }
  }
  if (jeTemaLekcije(primerId)) vratiKontrolnuSobu();
  const kosa = putanja.indexOf("/");
  if (kosa <= 0) return;
  const side = putanja.slice(0, kosa);
  const put = putanja.slice(kosa + 1);
  if (side !== "client" && side !== "server") return;
  if (side === "server" && !serverTabVidljiv(cas)) return;
  stranaModa = side;
  stranaRucno = true;
  if (sesija.strana !== side) primeniDogadaj({ tip: "strana", strana: side });
  if (sesija.otvoreno[sesija.strana] !== put) primeniDogadaj({ tip: "otvori", put });
}

function primeniHash() {
  const adresa = procitajMesto(zapisAdrese());
  if (adresa.vrsta === "prazno" || adresa.vrsta === "nepoznato") return false;
  if (adresa.vrsta === "uvod") {
    uvod = true;
    fokusIzAdrese = null;
    fajlIzAdrese = "";
    cekajFokus = false;
    return true;
  }
  if (adresa.cas < 1 || adresa.cas > dokument.trajanjeTema) return false;
  const promenaTeme = uvod || adresa.cas !== cas;
  uvod = false;
  cas = adresa.cas;
  rasklopiTemu(cas);
  if (adresa.korak != null) {
    const item = lecture();
    const max = item?.steps.length ? item.steps.length - 1 : 0;
    korakPoCasu.set(cas, Math.max(0, Math.min(adresa.korak, max)));
  }
  if (adresa.deo) deo = adresa.deo;
  else if (promenaTeme) deo = podrazumevaniDeo();
  const indeks = trenutniIndeks();
  if (adresa.blok && deo !== "editor") {
    blokPoMestu.set(mestoBloka(indeks, deo), adresa.blok);
    fokusIzAdrese = { deo, blok: adresa.blok };
    cekajFokus = true;
  } else {
    fokusIzAdrese = null;
    cekajFokus = false;
  }
  fajlIzAdrese = deo === "editor" && adresa.fajl ? adresa.fajl : "";
  if (promenaTeme) sakrijPanelSelekcije();
  return true;
}

function naHash() {
  if (pisemAdresu) return;
  if (location.hash && !hesJeMesto()) return;
  if (!location.hash && hashOdgovara(relativnaPutanja(), trenutnoMesto())) return;
  if (hesJeMesto() && hashOdgovara(location.hash, trenutnoMesto())) {
    uskladiAdresu();
    return;
  }
  if (!primeniHash()) return;
  izHasha = true;
  renderLecture();
}

function trenutniKorak() {
  const item = lecture();
  if (!item || !item.steps.length) return null;
  return item.steps[Math.min(indeksKoraka(), item.steps.length - 1)];
}

function kljucDiskusije() {
  return `${cas}:${rezervaPoCasu.get(cas) ? "rezerva" : "glavna"}`;
}

function zabeleziOtvoreno(i) {
  const stanje = lokalno.stanje();
  if (uvod) {
    if (!stanje.mesto.uvod) lokalno.promeni(zabeleziUvod);
    return;
  }
  const red = stanje.napredak[String(cas)];
  if (red && red.poslednji === i && red.vidjeni.includes(i) && stanje.mesto.tema === cas && !stanje.mesto.uvod) return;
  lokalno.promeni((sada) => zabeleziKorak(sada, cas, i));
}

function otvoriUvod() {
  uvod = true;
  cekajFokus = false;
  fokusIzAdrese = null;
  renderLecture();
}

function rasklopiTemu(n) {
  sklopljeneTeme.delete(n);
}

function temaRasklopljena(n) {
  return otvoreneTeme.has(n) || (n === cas && !sklopljeneTeme.has(n));
}

function otvoriTemu(n, korak) {
  if (n < 1 || n > dokument.trajanjeTema) return;
  if (korak !== undefined) korakPoCasu.set(n, korak);
  if (uvod || n !== cas) deo = podrazumevaniDeo();
  uvod = false;
  cas = n;
  rasklopiTemu(n);
  sakrijPanelSelekcije();
  cekajFokus = false;
  fokusIzAdrese = null;
  renderLecture();
}

function redTeme(n) {
  return nav.querySelector(`.tema-red[data-n="${n}"]`);
}

function prvaVidljivaTema() {
  const vrh = nav.getBoundingClientRect().top;
  const red = [...nav.querySelectorAll(".tema-red")].find((dugme) => dugme.getBoundingClientRect().bottom > vrh);
  return red ? Number(red.dataset.n) : 0;
}

function odmakOdVrha(n) {
  const red = redTeme(n);
  return red ? red.getBoundingClientRect().top - nav.getBoundingClientRect().top : null;
}

function paintNav() {
  const sidro = sidroNava || prvaVidljivaTema();
  sidroNava = 0;
  const odmak = odmakOdVrha(sidro);
  const skrol = nav.scrollTop;
  crtajNav();
  nav.scrollTop = skrol;
  const posle = odmakOdVrha(sidro);
  if (odmak !== null && posle !== null) nav.scrollTop += posle - odmak;
}

const kesSvg = new Map();

function prikaziSliku(bedz, put) {
  const src = putanjaAseta(put);
  if (!/\.svg(?:$|\?)/i.test(put)) {
    const img = document.createElement("img");
    img.alt = "";
    img.src = src;
    bedz.append(img);
    return;
  }
  const spreman = kesSvg.get(src);
  if (spreman) {
    bedz.append(spreman.cloneNode(true));
    return;
  }
  fetch(src)
    .then((odgovor) => {
      if (!odgovor.ok) throw new Error("svg");
      return odgovor.text();
    })
    .then((tekst) => {
      const svg = new DOMParser().parseFromString(tekst, "image/svg+xml").documentElement;
      if (svg.localName !== "svg" || svg.querySelector("parsererror, script")) return;
      svg.setAttribute("class", "ikona");
      svg.setAttribute("aria-hidden", "true");
      kesSvg.set(src, svg);
      if (bedz.isConnected) bedz.replaceChildren(svg.cloneNode(true));
    })
    .catch(() => {});
}

function bedzTeme(izvor) {
  const bedz = document.createElement("span");
  bedz.className = "tema-bedz";
  bedz.setAttribute("aria-hidden", "true");
  if (izvor?.slika) {
    bedz.classList.add("tema-bedz-slika");
    prikaziSliku(bedz, izvor.slika);
    return bedz;
  }
  const znak = ikonica(izvor?.ikona || "book-open");
  if (znak) bedz.append(znak);
  return bedz;
}

function statusKrug(gotova, tekuca) {
  const status = document.createElement("span");
  status.className = "tema-status";
  status.setAttribute("aria-hidden", "true");
  if (gotova) {
    status.classList.add("tema-status-gotova");
    const kvacica = ikonica("check");
    if (kvacica) status.append(kvacica);
  } else if (tekuca) status.classList.add("tema-status-tekuca");
  return status;
}

function napredakTeme(gotovo, ukupno) {
  const omot = document.createElement("span");
  omot.className = "tema-napredak";
  const traka = document.createElement("span");
  traka.className = "tema-traka";
  traka.setAttribute("aria-hidden", "true");
  const pun = document.createElement("span");
  pun.className = "tema-traka-pun";
  const udeo = ukupno ? gotovo / ukupno : 0;
  pun.style.width = `${Math.round(udeo * 1000) / 10}%`;
  traka.append(pun);
  const broj = document.createElement("span");
  broj.className = "tema-napredak-broj";
  broj.textContent = ukupno && gotovo === ukupno ? "100%" : `${gotovo}/${ukupno}`;
  omot.append(traka, broj);
  return omot;
}

function strelaTeme(otvoren, ime) {
  const omot = document.createElement("span");
  omot.className = "tema-strela";
  omot.setAttribute("aria-hidden", "true");
  const znak = ikonica(ime || (otvoren ? "chevron-up" : "chevron-down"));
  if (znak) omot.append(znak);
  return omot;
}

function teloTeme(naslov, podnaslov) {
  const telo = document.createElement("span");
  telo.className = "tema-telo";
  const ime = document.createElement("span");
  ime.className = "tema-naslov";
  ime.textContent = naslov;
  telo.append(ime);
  if (podnaslov) {
    const pod = document.createElement("small");
    pod.textContent = podnaslov;
    telo.append(pod);
  }
  return telo;
}

function crtajNav() {
  const provera = ucitajKurs(dokument);
  nav.replaceChildren();
  if (!provera.ok) return;
  const uvodDugme = document.createElement("button");
  uvodDugme.type = "button";
  uvodDugme.className = "uvod-red";
  if (uvod) {
    uvodDugme.setAttribute("aria-current", "page");
    uvodDugme.classList.add("tema-aktivna");
  }
  uvodDugme.append(teloTeme(t("Uvod"), t("Pre prve teme")), statusKrug(false, uvod), bedzTeme(dokument.uvod), strelaTeme(false, "chevron-right"));
  uvodDugme.addEventListener("click", () => otvoriUvod());
  nav.append(uvodDugme);
  for (const item of lectures) {
    const otvoren = !uvod && temaRasklopljena(item.n);
    const aktivna = !uvod && item.n === cas;
    const vidjeni = vidjeniKoraci(lokalno.stanje(), item.n).filter((i) => i < item.steps.length);
    const zavrsena = item.steps.length > 0 && vidjeni.length === item.steps.length;
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "tema-red";
    if (aktivna) dugme.classList.add("tema-aktivna");
    if (zavrsena) dugme.classList.add("tema-gotova");
    if (otvoren) dugme.classList.add("tema-otvorena");
    dugme.dataset.n = String(item.n);
    if (aktivna) dugme.setAttribute("aria-current", "page");
    dugme.setAttribute("aria-expanded", String(otvoren));
    dugme.append(
      teloTeme(t`Tema ${item.n} — ${item.title}`, item.podnaslov),
      statusKrug(zavrsena, aktivna && !zavrsena),
      bedzTeme(item),
      strelaTeme(otvoren),
      napredakTeme(vidjeni.length, item.steps.length),
    );
    dugme.addEventListener("click", () => {
      if (uvod) {
        otvoriTemu(item.n);
        return;
      }
      if (temaRasklopljena(item.n)) {
        otvoreneTeme.delete(item.n);
        if (item.n === cas) sklopljeneTeme.add(item.n);
      } else {
        sklopljeneTeme.delete(item.n);
        otvoreneTeme.add(item.n);
      }
      sidroNava = item.n;
      paintNav();
    });
    nav.append(dugme);
    if (!otvoren) continue;
    const lista = document.createElement("ol");
    lista.className = "tema-koraci";
    item.steps.forEach((korak, ki) => {
      const stavka = document.createElement("li");
      const korakDugme = document.createElement("button");
      korakDugme.type = "button";
      korakDugme.className = "korak-red";
      const natpis = document.createElement("span");
      natpis.className = "korak-natpis";
      const broj = document.createElement("span");
      broj.className = "korak-broj";
      broj.textContent = String(ki + 1);
      natpis.append(broj, document.createTextNode(` ${korak.naslov}`));
      const znak = document.createElement("span");
      znak.className = "korak-znak";
      znak.setAttribute("aria-hidden", "true");
      if (vidjeni.includes(ki)) {
        korakDugme.classList.add("korak-vidjen");
        const kvacica = ikonica("check");
        if (kvacica) znak.append(kvacica);
      }
      const strela = document.createElement("span");
      strela.className = "korak-strela";
      strela.setAttribute("aria-hidden", "true");
      const desno = ikonica("chevron-right");
      if (desno) strela.append(desno);
      korakDugme.append(natpis, znak, strela);
      if (item.n === cas && ki === indeksKoraka()) korakDugme.setAttribute("aria-current", "page");
      korakDugme.addEventListener("click", () => {
        sidroNava = item.n;
        otvoriTemu(item.n, ki);
      });
      stavka.append(korakDugme);
      lista.append(stavka);
    });
    nav.append(lista);
  }
}

function prikaziDeo() {
  for (const ime of ["koraci", "diskusija", "editor"]) {
    const otvoren = ime === deo;
    document.querySelector(`#sekcija-${ime}`).hidden = !otvoren;
    const tab = document.querySelector(`#tab-${ime}`);
    tab.setAttribute("aria-selected", String(otvoren));
    tab.tabIndex = otvoren ? 0 : -1;
  }
  document.body.classList.toggle("editor-pun", deo === "editor");
  prikaziMobilFooter();
}

function otvoriDeo(ime) {
  deo = ime;
  cekajFokus = false;
  fokusIzAdrese = null;
  if (usko()) zatvoriMobilSheetove();
  prikaziDeo();
  uskladiAdresu();
}

function usko() {
  return window.matchMedia("(max-width: 860px)").matches;
}

function zatvoriMobilNav() {
  if (!navOtvoren) return;
  navOtvoren = false;
  prikaziNav();
}

function zatvoriMobilProfil() {
  if (!profilOtvoren) return;
  profilOtvoren = false;
  prikaziMobilProfil();
}

function zatvoriMobilPretragu() {
  if (!pretragaOtvorena) return;
  pretragaOtvorena = false;
  prikaziMobilPretragu();
}

function zatvoriMobilSheetove() {
  zatvoriMobilNav();
  zatvoriMobilProfil();
  zatvoriMobilPretragu();
  zatvoriMobilIzborSheetove();
}

function prikaziMobilProfil() {
  const mobil = usko();
  if (!mobil) profilOtvoren = false;
  document.body.classList.toggle("mobil-profil-otvoren", mobil && profilOtvoren);
  if (mobilPodesavanja) mobilPodesavanja.hidden = !(mobil && profilOtvoren);
  if (mobilFtPodesavanja) mobilFtPodesavanja.setAttribute("aria-expanded", String(profilOtvoren));
  osveziMobilZavesu();
}

function prikaziMobilPretragu() {
  const mobil = usko();
  if (!mobil) pretragaOtvorena = false;
  document.body.classList.toggle("mobil-pretraga-otvoren", mobil && pretragaOtvorena);
  if (mobilPretraga) mobilPretraga.hidden = !(mobil && pretragaOtvorena);
  if (mobilFtPretraga) mobilFtPretraga.setAttribute("aria-expanded", String(pretragaOtvorena));
  if (searchForm && searchFormRoditelj && mobilPretragaMesto) {
    if (mobil && pretragaOtvorena) {
      mobilPretragaMesto.append(searchForm);
      window.setTimeout(() => q?.focus(), 60);
    } else if (searchForm.parentElement === mobilPretragaMesto) {
      searchFormRoditelj.append(searchForm);
    }
  }
  osveziMobilZavesu();
}

function osveziMobilZavesu() {
  const mobil = usko();
  const otvoren = mobil && (navOtvoren || profilOtvoren || pretragaOtvorena || nedSheetOtvoren || korSheetOtvoren);
  if (mobilZavesa) {
    mobilZavesa.hidden = !otvoren;
    mobilZavesa.setAttribute("aria-hidden", String(!otvoren));
    mobilZavesa.tabIndex = otvoren ? 0 : -1;
  }
}

function zatvoriMobilIzborSheetove() {
  if (!nedSheetOtvoren && !korSheetOtvoren) return;
  nedSheetOtvoren = false;
  korSheetOtvoren = false;
  if (mobilFtTema) mobilFtTema.setAttribute("aria-expanded", "false");
  prikaziMobilIzborSheetove();
}

function prikaziMobilIzborSheetove() {
  const mobil = usko();
  if (!mobil) {
    nedSheetOtvoren = false;
    korSheetOtvoren = false;
  }
  document.body.classList.toggle("mobil-ned-sheet-otvoren", mobil && nedSheetOtvoren);
  document.body.classList.toggle("mobil-kor-sheet-otvoren", mobil && korSheetOtvoren);
  if (mobilNedSheet) mobilNedSheet.hidden = !(mobil && nedSheetOtvoren);
  if (mobilKorSheet) mobilKorSheet.hidden = !(mobil && korSheetOtvoren);
  if (mobilNedPad) mobilNedPad.setAttribute("aria-expanded", String(nedSheetOtvoren));
  if (mobilKorSredina) mobilKorSredina.setAttribute("aria-expanded", String(korSheetOtvoren));
  osveziMobilZavesu();
}

function otvoriMobilNedSheet() {
  zatvoriMobilProfil();
  zatvoriMobilPretragu();
  zatvoriMobilNav();
  korSheetOtvoren = false;
  nedSheetOtvoren = true;
  if (mobilFtTema) mobilFtTema.setAttribute("aria-expanded", "true");
  prikaziMobilIzborSheetove();
}

function otvoriMobilKorSheet() {
  zatvoriMobilProfil();
  zatvoriMobilPretragu();
  zatvoriMobilNav();
  nedSheetOtvoren = false;
  korSheetOtvoren = true;
  prikaziMobilIzborSheetove();
}

function prebaciMobilNedSheet() {
  if (nedSheetOtvoren) zatvoriMobilIzborSheetove();
  else otvoriMobilNedSheet();
}

function prebaciMobilKorSheet() {
  if (korSheetOtvoren) zatvoriMobilIzborSheetove();
  else otvoriMobilKorSheet();
}

function zatvoriMobilPadMenije() {
  zatvoriMobilIzborSheetove();
}

function prikaziMobilFooter() {
  const mobil = usko();
  if (mobilFooter) mobilFooter.hidden = !mobil;
  if (mobilNavTraka) mobilNavTraka.hidden = !mobil;
  if (mobilNavRed) mobilNavRed.hidden = !mobil;
  if (mobilNavPrekidac) mobilNavPrekidac.hidden = !mobil;
  if (!mobil) {
    mobilNavPrisilno = false;
    zatvoriMobilPadMenije();
    document.body.classList.remove("mobil-glava-skupljena", "mobil-nav-prisilno");
    clearTimeout(skrolSidroTajmer);
    document.documentElement.style.overflowAnchor = "";
  } else osveziMobilGlavaSkrol();
  document.body.classList.toggle("mobil-segment-vidljiv", mobil);
}

function ugasiSkrolSidro() {
  document.documentElement.style.overflowAnchor = "none";
  clearTimeout(skrolSidroTajmer);
  skrolSidroTajmer = setTimeout(() => {
    document.documentElement.style.overflowAnchor = "";
  }, 450);
}

function osveziMobilGlavaSkrol() {
  if (!usko()) return;
  const skrol = window.scrollY || document.documentElement.scrollTop || 0;
  if (skrol <= MOBIL_SKROL_PRAG) mobilNavPrisilno = false;
  const skupljeno = skrol > MOBIL_SKROL_PRAG && !mobilNavPrisilno;
  if (skupljeno !== document.body.classList.contains("mobil-glava-skupljena")) ugasiSkrolSidro();
  document.body.classList.toggle("mobil-glava-skupljena", skupljeno);
  document.body.classList.toggle("mobil-nav-prisilno", mobilNavPrisilno);
  if (mobilNavPrekidac) {
    const redVidljiv = !skupljeno || mobilNavPrisilno;
    mobilNavPrekidac.setAttribute("aria-expanded", String(redVidljiv));
    mobilNavPrekidac.setAttribute("aria-pressed", String(redVidljiv));
  }
}

function osveziMobilTemu(item) {
  const broj = t`Tema ${item.n} od ${dokument.trajanjeTema}`;
  const naslov = item.title;
  const pod = item.podnaslov || "";
  for (const [idBroj, idNaslov, idPod] of [["#mobil-tema-broj", "#mobil-tema-naslov", "#mobil-tema-podnaslov"]]) {
    const elBroj = document.querySelector(idBroj);
    const elNaslov = document.querySelector(idNaslov);
    const elPod = document.querySelector(idPod);
    if (elBroj) elBroj.textContent = broj;
    if (elNaslov) elNaslov.textContent = naslov;
    if (elPod) elPod.textContent = pod;
  }
  document.body.classList.toggle("mobil-tema-prva", cas <= 1);
  document.body.classList.toggle("mobil-tema-poslednja", cas >= dokument.trajanjeTema);
}

function dvocifren(broj) {
  return String(broj).padStart(2, "0");
}

function osveziMobilNavTraka(item, i) {
  if (!mobilNavTraka || !usko()) return;
  const brojNed = document.querySelector("#mobil-ned-broj");
  const naslovNed = document.querySelector("#mobil-ned-naslov");
  const glavaKor = document.querySelector("#mobil-kor-glava");
  const metaNedSheet = document.querySelector("#mobil-ned-sheet-meta");
  const metaKorSheet = document.querySelector("#mobil-kor-sheet-meta");
  const naslovKorSheet = document.querySelector("#mobil-kor-sheet-naslov");
  if (brojNed) brojNed.textContent = `${item.n}.`;
  if (naslovNed) naslovNed.textContent = item.title;
  if (glavaKor) glavaKor.textContent = `${i + 1} / ${item.steps.length}`;
  if (metaNedSheet) metaNedSheet.textContent = t`${dokument.trajanjeTema} tema`;
  if (metaKorSheet) metaKorSheet.textContent = t`${item.steps.length} koraka`;
  if (naslovKorSheet) naslovKorSheet.textContent = t`Koraci — Tema ${item.n}`;
  const korNazad = document.querySelector("#mobil-kor-nazad");
  const korNapred = document.querySelector("#mobil-kor-napred");
  if (korNazad) korNazad.disabled = i === 0;
  if (korNapred) korNapred.disabled = i >= item.steps.length - 1;
  document.body.classList.toggle("mobil-tema-prva", cas <= 1);
  document.body.classList.toggle("mobil-tema-poslednja", cas >= dokument.trajanjeTema);
  if (mobilNedLista) {
    mobilNedLista.replaceChildren();
    for (const lekcija of lectures) {
      const li = document.createElement("li");
      const dugme = document.createElement("button");
      dugme.type = "button";
      dugme.className = "mobil-izbor-stavka";
      dugme.setAttribute("role", "option");
      if (!uvod && lekcija.n === cas) {
        dugme.setAttribute("aria-selected", "true");
        dugme.classList.add("mobil-izbor-stavka-aktivna");
      }
      const krug = document.createElement("span");
      krug.className = "mobil-izbor-krug";
      krug.textContent = String(lekcija.n);
      const sredina = document.createElement("span");
      sredina.className = "mobil-izbor-sredina";
      const naslov = document.createElement("span");
      naslov.className = "mobil-izbor-naslov";
      naslov.textContent = lekcija.title;
      const { vidjeno, ukupno } = popunaKoraka(vidjeniKoraci(lokalno.stanje(), lekcija.n), lekcija.steps.length);
      const traka = document.createElement("span");
      traka.className = "mobil-izbor-napredak";
      traka.setAttribute("aria-hidden", "true");
      const punjenje = document.createElement("span");
      punjenje.style.width = ukupno ? `${(100 * vidjeno) / ukupno}%` : "0%";
      traka.append(punjenje);
      sredina.append(naslov, traka);
      const desno = document.createElement("span");
      desno.className = "mobil-izbor-desno";
      const metaBroj = document.createElement("span");
      metaBroj.className = "mobil-izbor-meta-broj";
      metaBroj.textContent = `${vidjeno} / ${ukupno}`;
      desno.append(metaBroj, ikonica("chevron-right"));
      dugme.append(krug, sredina, desno);
      dugme.addEventListener("click", () => {
        if (lekcija.n !== cas || uvod) otvoriTemu(lekcija.n);
        else sakrijPanelSelekcije();
      });
      li.append(dugme);
      mobilNedLista.append(li);
    }
  }
  if (mobilKorLista) {
    mobilKorLista.replaceChildren();
    const vidjeniOve = vidjeniKoraci(lokalno.stanje(), cas);
    item.steps.forEach((korakNed, ki) => {
      const vidjen = vidjeniOve.includes(ki);
      const li = document.createElement("li");
      const dugme = document.createElement("button");
      dugme.type = "button";
      dugme.className = "mobil-izbor-stavka";
      dugme.setAttribute("role", "option");
      if (ki === i) {
        dugme.setAttribute("aria-selected", "true");
        dugme.classList.add("mobil-izbor-stavka-aktivna");
      }
      const krug = document.createElement("span");
      krug.className = "mobil-izbor-krug";
      krug.textContent = String(ki + 1);
      const sredina = document.createElement("span");
      sredina.className = "mobil-izbor-sredina";
      const naslov = document.createElement("span");
      naslov.className = "mobil-izbor-naslov";
      naslov.textContent = korakNed.naslov;
      sredina.append(naslov);
      const desno = document.createElement("span");
      desno.className = "mobil-izbor-desno";
      if (vidjen && ki !== i) desno.append(ikonica("check"));
      else if (ki === i) desno.append(ikonica("circle-dot"));
      else desno.append(ikonica("chevron-right"));
      dugme.append(krug, sredina, desno);
      dugme.addEventListener("click", () => {
        if (ki !== i) {
          korakPoCasu.set(cas, ki);
          renderLecture();
        }
        sakrijPanelSelekcije();
      });
      li.append(dugme);
      mobilKorLista.append(li);
    });
  }
  if (modPredavanja()) zatvoriMobilIzborSheetove();
}

function pomeriTemuPrstom(dx) {
  if (!usko()) return false;
  const sledeca = pomeriTemu(cas, dx < 0 ? 1 : -1, dokument.trajanjeTema);
  if (sledeca === cas) return false;
  animTeme = dx < 0 ? 1 : -1;
  otvoriTemu(sledeca);
  return true;
}

function pomeriKorakPrstom(dx) {
  const item = lectures.find((lekcija) => lekcija.n === cas);
  if (!item || deo !== "koraci" || !usko()) return false;
  const i = indeksKoraka();
  if (dx < 0 && i < item.steps.length - 1) {
    korakPoCasu.set(cas, i + 1);
    animKoraka = 1;
    sakrijPanelSelekcije();
    renderLecture();
    return true;
  }
  if (dx > 0 && i > 0) {
    korakPoCasu.set(cas, i - 1);
    animKoraka = -1;
    sakrijPanelSelekcije();
    renderLecture();
    return true;
  }
  return false;
}

function prikaziNav() {
  const mobil = usko();
  document.body.classList.toggle("mobil", mobil);
  if (mobil) {
    document.body.classList.remove("nav-skriven");
    document.body.classList.toggle("mobil-nav-otvoren", navOtvoren);
    osveziMobilZavesu();
  } else {
    document.body.classList.remove("mobil-nav-otvoren");
    document.body.classList.toggle("nav-skriven", !navOtvoren);
    zatvoriMobilProfil();
    zatvoriMobilPretragu();
    if (mobilZavesa) {
      mobilZavesa.hidden = true;
      mobilZavesa.setAttribute("aria-hidden", "true");
      mobilZavesa.tabIndex = -1;
    }
  }
  navPreklop.setAttribute("aria-expanded", String(navOtvoren));
  navPreklop.setAttribute("aria-label", navOtvoren ? t("Sakrij navigaciju") : t("Prikaži navigaciju"));
  prikaziMobilFooter();
}

function primeniUdeo() {
  udeoEditora = Math.min(80, Math.max(20, udeoEditora));
  podela.style.setProperty("--editor-udeo", `${udeoEditora}fr`);
  podela.style.setProperty("--pregled-udeo", `${100 - udeoEditora}fr`);
  traka.setAttribute("aria-valuenow", String(udeoEditora));
}

function pomeriUdeo(clientX) {
  const okvir = podela.getBoundingClientRect();
  if (!okvir.width) return;
  udeoEditora = Math.round(((clientX - okvir.left) / okvir.width) * 100);
  primeniUdeo();
}

function fragmentTeksta(tekst) {
  const frag = document.createDocumentFragment();
  const izvor = tekst || "";
  if (!pojmovi.length) {
    frag.append(document.createTextNode(izvor));
    return frag;
  }
  const donji = izvor.toLocaleLowerCase(jezik());
  const zauzeto = Array(izvor.length).fill(false);
  const pogodci = [];
  const sortirani = [...pojmovi].sort((a, b) => b.ime.length - a.ime.length);
  for (const pojam of sortirani) {
    const cilj = pojam.ime.toLocaleLowerCase(jezik());
    let od = 0;
    while (od <= donji.length - cilj.length) {
      const at = donji.indexOf(cilj, od);
      if (at < 0) break;
      const pre = at === 0 || !/[\p{L}\p{N}_]/u.test(donji[at - 1]);
      const kraj = at + cilj.length;
      const posle = kraj === donji.length || !/[\p{L}\p{N}_]/u.test(donji[kraj]);
      const slobodno = zauzeto.slice(at, kraj).every((z) => !z);
      if (pre && posle && slobodno) {
        for (let s = at; s < kraj; s += 1) zauzeto[s] = true;
        pogodci.push({ at, kraj, pojam });
      }
      od = at + Math.max(cilj.length, 1);
    }
  }
  pogodci.sort((a, b) => a.at - b.at);
  let kursor = 0;
  for (const pogodak of pogodci) {
    if (pogodak.at > kursor) frag.append(document.createTextNode(izvor.slice(kursor, pogodak.at)));
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "pojam-crta";
    dugme.textContent = izvor.slice(pogodak.at, pogodak.kraj);
    const otvori = () => prikaziTooltip(dugme, pogodak.pojam);
    dugme.addEventListener("mouseenter", otvori);
    dugme.addEventListener("focus", otvori);
    dugme.addEventListener("mouseleave", zakaziZatvaranjeTooltipa);
    dugme.addEventListener("blur", zakaziZatvaranjeTooltipa);
    dugme.addEventListener("click", () => {
      if (tooltip.dataset.ime === pogodak.pojam.ime && !tooltip.hidden) sakrijTooltip();
      else otvori();
    });
    frag.append(dugme);
    kursor = pogodak.kraj;
  }
  if (kursor < izvor.length) frag.append(document.createTextNode(izvor.slice(kursor)));
  return frag;
}

function cvorDelova(delovi) {
  const frag = document.createDocumentFragment();
  for (const deo of delovi) {
    const unutra = fragmentTeksta(deo.tekst);
    if (deo.jako) {
      const jako = document.createElement("strong");
      jako.append(unutra);
      frag.append(jako);
    } else if (deo.kod) {
      const kod = document.createElement("code");
      kod.append(unutra);
      frag.append(kod);
    } else {
      frag.append(unutra);
    }
  }
  return frag;
}

function cvoroviSaOgradama(tekst, dijagrami = []) {
  const linije = String(tekst || "").split("\n");
  const cvorovi = [];
  let proza = [];
  let kod = null;
  let jezik = "";
  const isprazniProzu = () => {
    const telo = proza.join("\n").trim();
    proza = [];
    if (telo) cvorovi.push(...cvoroviPasusa(telo));
  };
  for (const linija of linije) {
    if (kod) {
      if (/^```\s*$/.test(linija)) {
        if (jezik === "mermaid") {
          const figura = document.createElement("div");
          figura.className = "figura figura-mermaid";
          dijagrami.push([figura, kod.join("\n")]);
          cvorovi.push(figura);
        } else {
          const pre = document.createElement("pre");
          pre.className = "pitanje-kod";
          const code = document.createElement("code");
          popuniKod(code, kod.join("\n"), jezik);
          pre.append(code);
          cvorovi.push(pre);
        }
        kod = null;
        jezik = "";
      } else kod.push(linija);
      continue;
    }
    const otvor = /^```([A-Za-z0-9_+-]*)\s*$/.exec(linija);
    if (otvor) {
      isprazniProzu();
      kod = [];
      jezik = otvor[1].toLowerCase();
      continue;
    }
    proza.push(linija);
  }
  if (kod) proza.push("```", ...kod);
  isprazniProzu();
  return cvorovi;
}

function podeliPitanje(tekst) {
  const izvor = String(tekst || "").replace(/\s+$/, "");
  const prelom = izvor.indexOf("\n\n");
  if (prelom < 0) return { naslov: izvor.trim(), telo: "" };
  return { naslov: izvor.slice(0, prelom).trim(), telo: izvor.slice(prelom + 2).trim() };
}

function cvoroviPasusa(tekst) {
  const izvor = tekst || "";
  const blokovi = blokoviProze(izvor);
  const obican = blokovi.length === 1
    && blokovi[0].vrsta === "pasus"
    && blokovi[0].delovi.length === 1
    && !blokovi[0].delovi[0].jako
    && !blokovi[0].delovi[0].kod
    && blokovi[0].delovi[0].tekst === izvor;
  if (obican) {
    const p = document.createElement("p");
    p.append(fragmentTeksta(izvor));
    return [p];
  }
  return blokovi.map((blok) => {
    if (blok.vrsta === "naslov") {
      const nivo = Math.min(4, Math.max(2, blok.nivo));
      const naslov = document.createElement(`h${nivo}`);
      naslov.append(cvorDelova(blok.delovi));
      return naslov;
    }
    if (blok.vrsta === "lista" || blok.vrsta === "brojna") {
      const lista = document.createElement(blok.vrsta === "brojna" ? "ol" : "ul");
      for (const stavka of blok.stavke) {
        const li = document.createElement("li");
        li.append(cvorDelova(stavka));
        lista.append(li);
      }
      return lista;
    }
    if (blok.vrsta === "tabela") {
      const tabela = document.createElement("table");
      tabela.className = "proza-tabela";
      const glava = document.createElement("thead");
      const glavaRed = document.createElement("tr");
      for (const celija of blok.zaglavlje) {
        const th = document.createElement("th");
        th.append(cvorDelova(celija));
        glavaRed.append(th);
      }
      glava.append(glavaRed);
      const telo = document.createElement("tbody");
      for (const red of blok.redovi) {
        const tr = document.createElement("tr");
        for (const celija of red) {
          const td = document.createElement("td");
          td.append(cvorDelova(celija));
          tr.append(td);
        }
        telo.append(tr);
      }
      tabela.append(glava, telo);
      return tabela;
    }
    const p = document.createElement("p");
    p.append(cvorDelova(blok.delovi));
    return p;
  });
}

function cvoroviProze(tekst, dijagrami) {
  if (!imaMermaid(tekst)) return cvoroviPasusa(tekst);
  const cvorovi = [];
  for (const blok of blokoviTeksta(tekst)) {
    if (blok.vrsta === "tekst") {
      cvorovi.push(...cvoroviPasusa(blok.tekst));
      continue;
    }
    const dijagram = document.createElement("div");
    dijagram.className = "figura figura-mermaid";
    dijagrami.push([dijagram, blok.izvor]);
    cvorovi.push(dijagram);
  }
  return cvorovi;
}

const KASNIJENJE_TOOLTIPA = 1000;
let zatvaranjeTooltipa = 0;

function prekiniZatvaranjeTooltipa() {
  clearTimeout(zatvaranjeTooltipa);
  zatvaranjeTooltipa = 0;
}

function drziTooltip() {
  if (tooltip.matches(":hover")) return true;
  return [...document.querySelectorAll(".pojam-crta")].some((dugme) => dugme.matches(":hover"));
}

function zakaziZatvaranjeTooltipa() {
  prekiniZatvaranjeTooltipa();
  zatvaranjeTooltipa = setTimeout(() => {
    zatvaranjeTooltipa = 0;
    if (drziTooltip()) return;
    sakrijTooltip();
  }, KASNIJENJE_TOOLTIPA);
}

function ciljDrziTooltip(cilj) {
  if (!(cilj instanceof Node)) return false;
  if (tooltip.contains(cilj)) return true;
  const el = cilj instanceof Element ? cilj : cilj.parentElement;
  return Boolean(el && el.closest(".pojam-crta"));
}

function prikaziTooltip(sidro, pojam) {
  prekiniZatvaranjeTooltipa();
  const polja = poljaPojma(pojam);
  tooltip.hidden = false;
  tooltip.dataset.ime = polja.ime;
  tooltip.replaceChildren();
  const ime = document.createElement("strong");
  ime.textContent = polja.ime;
  const def = document.createElement("p");
  def.textContent = polja.definicija;
  tooltip.append(ime, def);
  if (polja.izbegava) {
    const izb = document.createElement("p");
    izb.className = "meta";
    izb.textContent = polja.izbegava;
    tooltip.append(izb);
  }
  const rect = sidro.getBoundingClientRect();
  tooltip.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 360))}px`;
  tooltip.style.top = `${rect.bottom + 6}px`;
}

function sakrijTooltip() {
  prekiniZatvaranjeTooltipa();
  tooltip.hidden = true;
  tooltip.dataset.ime = "";
}

tooltip.addEventListener("mouseenter", prekiniZatvaranjeTooltipa);
tooltip.addEventListener("mouseleave", zakaziZatvaranjeTooltipa);
document.addEventListener("pointerdown", (dogadjaj) => {
  if (tooltip.hidden || ciljDrziTooltip(dogadjaj.target)) return;
  zakaziZatvaranjeTooltipa();
});

function postaviDefiniciju(polja) {
  aktivnaDefinicija = polja;
  const kutija = document.querySelector("#definicija");
  kutija.hidden = !polja;
  kutija.replaceChildren();
  if (!polja) return;
  const ime = document.createElement("strong");
  ime.textContent = polja.ime;
  const def = document.createElement("p");
  def.textContent = polja.definicija;
  kutija.append(ime, def);
  if (polja.izbegava) {
    const izb = document.createElement("p");
    izb.className = "meta";
    izb.textContent = polja.izbegava;
    kutija.append(izb);
  }
}

function odaberiPredlog(stavka) {
  document.querySelector("#typeahead").hidden = true;
  q.setAttribute("aria-expanded", "false");
  deo = "koraci";
  if (stavka.vrsta === "pojam") {
    postaviDefiniciju(poljaPojma(stavka));
    const lekcije = lekcijePojma(dokument, stavka.ime);
    otvoreneTeme.clear();
    for (const n of lekcije.teme) otvoreneTeme.add(n);
    if (lekcije.prvi) otvoriTemu(lekcije.prvi.tema, lekcije.prvi.korak);
    else renderLecture();
    return;
  }
  otvoriTemu(stavka.tema, stavka.korak);
}

function prikazRasporeda(blok, dijagrami) {
  const kartica = document.createElement("figure");
  kartica.className = "isecak isecak-raspored";
  const glava = document.createElement("header");
  const naslov = document.createElement("span");
  saIkonom(naslov, ikonaSekcije(blok), natpisSekcije(blok));
  glava.append(naslov);
  const figura = document.createElement("div");
  figura.className = "figura figura-raspored";
  figura.innerHTML = svgRasporeda(blok.naslov);
  kartica.append(glava, figura);
  const legenda = String(blok.tekst || "").trim();
  if (legenda) {
    const telo = document.createElement("div");
    telo.className = "raspored-legenda";
    telo.append(...cvoroviProze(legenda, dijagrami));
    kartica.append(telo);
  }
  return kartica;
}

function prikazStrukture(blok) {
  const kartica = document.createElement("figure");
  kartica.className = "isecak isecak-struktura";
  const glava = document.createElement("header");
  const naslov = document.createElement("span");
  saIkonom(naslov, ikonaSekcije(blok), natpisSekcije(blok));
  glava.append(naslov);
  const figura = document.createElement("div");
  figura.className = "figura figura-struktura";
  try {
    figura.innerHTML = svgStrukture(modelStrukture(blok.tekst));
  } catch {
    const prazno = document.createElement("p");
    prazno.className = "meta";
    prazno.textContent = t("Dijagram se ne crta.");
    figura.append(prazno);
  }
  kartica.append(glava, figura);
  return kartica;
}

function prikazMermaida(blok, dijagrami, crtez) {
  const kartica = document.createElement("figure");
  kartica.className = "isecak isecak-mermaid";
  const glava = document.createElement("header");
  const naslov = document.createElement("span");
  saIkonom(naslov, ikonaSekcije(blok), natpisSekcije(blok));
  glava.append(naslov);
  const figura = document.createElement("div");
  figura.className = "figura figura-mermaid";
  const izvor = izvorMermaida(blok.tekst);
  const crtezOdgovara = crtez && blok.veza === "figura" && izvor.trim() === mermaidFigura(crtez).trim();
  if (crtezOdgovara) void nacrtajFiguru(figura, crtez);
  else if (izvor.trim()) dijagrami.push([figura, izvor]);
  else {
    const prazno = document.createElement("p");
    prazno.className = "meta";
    prazno.textContent = placeholderSekcije(blok);
    figura.append(prazno);
  }
  kartica.append(glava, figura);
  return kartica;
}

function nacrtajTekstBloka(tekst, naslovTekst, ikona = "file-text", jezik = "") {
  const blok = document.createElement("section");
  blok.className = ikona === "book-open" ? "isecak isecak-knjiga" : "isecak";
  const glava = document.createElement("header");
  const naslov = document.createElement("span");
  saIkonom(naslov, ikona, naslovTekst);
  glava.append(naslov);
  const pre = document.createElement("pre");
  if (jezik) {
    const code = document.createElement("code");
    popuniKod(code, tekst, jezik);
    pre.append(code);
  } else pre.textContent = tekst;
  blok.append(glava, pre);
  return blok;
}

function placeholderSekcije(blok) {
  if (blok.vrsta === "pitanje") return t("Tekst pitanja.");
  if (blok.vrsta === "tekst") return t("Markdown: pasusi, **podebljano**, `kod`, spiskovi, ```mermaid.");
  if (blok.vrsta === "highlight" && blok.uloga === "kljucna") return t("Jedna kratka ključna ideja.");
  if (blok.vrsta === "highlight") return t("Tekst highlighta.");
  if (blok.vrsta === "dijagram") return t("Tekstualni dijagram.");
  if (blok.vrsta === "mermaid") return t("Mermaid izvor, na primer flowchart LR.");
  if (blok.vrsta === "struktura") return t("JSON crteža: kod, okviri i lifo.");
  if (blok.vrsta === "raspored") return t("Legenda ispod crteža prototipskog lanca.");
  return t("Kod ove sekcije.");
}

function prazneOpcije() {
  return [
    { key: "A", text: "", ok: false, why: "" },
    { key: "B", text: "", ok: true, why: "" },
  ];
}

function upisiAkoIma(blok, kljuc, vrednost) {
  if (String(vrednost || "").trim()) blok[kljuc] = vrednost;
  else delete blok[kljuc];
}

function uredjivacPitanja(blok, vezi, oznaka = "") {
  const izbor = blok.oblik === "izbor";
  const pitanje = napraviEditorTeksta(
    bezRucneNumeracije(blok.tekst || ""),
    { redovi: izbor ? 6 : 4, placeholder: t("Pitanje") },
    { opis: t("tekst pitanja") }
  );
  const odgovor = izbor
    ? null
    : napraviEditorTeksta(
        blok.odgovor || "",
        { redovi: 4, placeholder: t("Odgovor koji otvara sijalica.") },
        { opis: t("odgovor") }
      );
  const opcije = izbor
    ? napraviEditorOpcija(Array.isArray(blok.opcije) && blok.opcije.length >= 2 ? blok.opcije : prazneOpcije(), {
        opis: t("odgovore pitanja"),
      })
    : null;
  const analiza = napraviEditorTeksta(
    blok.analiza || "",
    { redovi: 4, placeholder: t("Obrazloženje pitalice za nastavnika.") },
    { opis: t("obrazloženje") }
  );
  const dodatno = napraviEditorTeksta(
    blok.dodatno || "",
    { redovi: 3, placeholder: t("Dodatno pitanje, posle glavnog objašnjenja.") },
    { opis: t("dodatno pitanje") }
  );
  const dodatniOdgovor = napraviEditorTeksta(
    blok.dodatniOdgovor || "",
    { redovi: 4, placeholder: t("Odgovor na dodatno pitanje.") },
    { opis: t("odgovor na dodatno") }
  );
  const wrap = document.createElement("div");
  wrap.className = "uredjivi-editor-pitalica";
  wrap.append(natpisPolja(oznaka ? t`Pitanje ${oznaka}` : t("Pitanje"), pitanje.telo));
  if (odgovor) wrap.append(natpisPolja(t("Odgovor"), odgovor.telo));
  if (opcije) wrap.append(opcije.telo);
  wrap.append(natpisPolja(t("Obrazloženje"), analiza.telo));
  wrap.append(natpisPolja(t("Dodatno pitanje"), dodatno.telo));
  wrap.append(natpisPolja(t("Odgovor na dodatno"), dodatniOdgovor.telo));
  const upisiPitanje = (vrednost) => {
    blok.tekst = bezRucneNumeracije(vrednost);
  };
  const upisiOdgovor = (vrednost) => upisiAkoIma(blok, "odgovor", vrednost);
  const upisiAnalizu = (vrednost) => upisiAkoIma(blok, "analiza", vrednost);
  const upisiDodatno = (vrednost) => upisiAkoIma(blok, "dodatno", vrednost);
  const upisiDodatniOdgovor = (vrednost) => upisiAkoIma(blok, "dodatniOdgovor", vrednost);
  return {
    telo: wrap,
    opis: natpisSekcije(blok),
    promenjeno: () =>
      pitanje.promenjeno() ||
      (odgovor ? odgovor.promenjeno() : false) ||
      (opcije ? opcije.promenjeno() : false) ||
      analiza.promenjeno() ||
      dodatno.promenjeno() ||
      dodatniOdgovor.promenjeno(),
    primeni() {
      pitanje.primeni(upisiPitanje);
      if (odgovor) odgovor.primeni(upisiOdgovor);
      if (opcije) {
        if (!Array.isArray(blok.opcije)) blok.opcije = [];
        opcije.primeni(blok.opcije);
      }
      analiza.primeni(upisiAnalizu);
      dodatno.primeni(upisiDodatno);
      dodatniOdgovor.primeni(upisiDodatniOdgovor);
      vezi();
    },
    ponisti() {
      pitanje.ponisti(upisiPitanje);
      if (odgovor) odgovor.ponisti(upisiOdgovor);
      if (opcije) {
        if (!Array.isArray(blok.opcije)) blok.opcije = [];
        opcije.ponisti(blok.opcije);
      }
      analiza.ponisti(upisiAnalizu);
      dodatno.ponisti(upisiDodatno);
      dodatniOdgovor.ponisti(upisiDodatniOdgovor);
      vezi();
    },
  };
}

function editorNaslovaITeksta(blok, placeholder) {
  let naslov = blok.naslov || "";
  let tekst = blok.tekst || "";
  const pocetniNaslov = naslov;
  const pocetniTekst = tekst;
  const omot = document.createElement("div");
  omot.className = "sekcija-polja";
  omot.append(
    poljeKratko(naslov, (vrednost) => {
      naslov = vrednost;
    }),
    poljeTeksta(tekst, { redovi: 4, placeholder }, (vrednost) => {
      tekst = vrednost;
    })
  );
  return {
    telo: omot,
    opis: natpisSekcije(blok),
    promenjeno: () => naslov !== pocetniNaslov || tekst !== pocetniTekst,
    primeni() {
      blok.naslov = naslov;
      blok.tekst = tekst;
    },
    ponisti() {
      blok.naslov = pocetniNaslov;
      blok.tekst = pocetniTekst;
      naslov = pocetniNaslov;
      tekst = pocetniTekst;
    },
  };
}

function uredjivacKoda(blok, vezi) {
  const sacuvan = String(blok.naslov || "");
  let naslov = naslovKoda(blok);
  let tekst = blok.tekst || "";
  const pocetniNaslov = naslov;
  const pocetniTekst = tekst;
  const naslovPolje = poljeKratko(naslov, (vrednost) => {
    naslov = vrednost;
  });
  naslovPolje.placeholder = t("Naslov, nije obavezan");
  naslovPolje.setAttribute("aria-label", t("Naslov koda"));
  const kodPolje = poljeTeksta(tekst, { redovi: 6, kod: true, placeholder: placeholderSekcije(blok) }, (vrednost) => {
    tekst = vrednost;
  });
  const omot = document.createElement("div");
  omot.className = "sekcija-polja";
  omot.append(natpisPolja(t("Naslov"), naslovPolje), kodPolje);
  return {
    telo: omot,
    opis: t("Kod"),
    promenjeno: () => naslov !== pocetniNaslov || tekst !== pocetniTekst,
    primeni() {
      const cist = naslov.trim();
      if (cist && cist !== "Mali eksperiment") blok.naslov = cist;
      else delete blok.naslov;
      blok.tekst = tekst;
      vezi();
    },
    ponisti() {
      naslov = pocetniNaslov;
      tekst = pocetniTekst;
      naslovPolje.value = pocetniNaslov;
      kodPolje.value = pocetniTekst;
      if (sacuvan.trim()) blok.naslov = sacuvan;
      else delete blok.naslov;
      blok.tekst = pocetniTekst;
      vezi();
    },
  };
}

function uredjivacSekcije(sirovi, blok, vezi, oznaka = "") {
  if (blok.vrsta === "pitanje") return uredjivacPitanja(blok, vezi, oznaka);
  if (blok.vrsta === "highlight" && blok.uloga !== "kljucna") {
    const editor = editorNaslovaITeksta(blok, placeholderSekcije(blok));
    const primeni = editor.primeni.bind(editor);
    const ponisti = editor.ponisti.bind(editor);
    editor.primeni = () => {
      primeni();
      vezi();
    };
    editor.ponisti = () => {
      ponisti();
      vezi();
    };
    return editor;
  }
  if (blok.vrsta === "kod") return uredjivacKoda(blok, vezi);
  const kod = blok.vrsta === "dijagram" || blok.vrsta === "mermaid" || blok.vrsta === "struktura";
  const editor = napraviEditorTeksta(
    blok.tekst || "",
    { redovi: blok.vrsta === "tekst" ? 8 : 6, kod, placeholder: placeholderSekcije(blok) },
    { opis: natpisSekcije(blok) }
  );
  return veziTekst(editor, (vrednost) => {
    blok.tekst = vrednost;
    vezi();
  });
}

function prikazTekstSekcije(blok, dijagrami, prviTekst) {
  const prikaz = document.createElement("div");
  prikaz.className = blok.veza === "prica" ? "lekcija-tekst prica-koraka" : "lekcija-tekst";
  if (prviTekst && !urediSadrzaj.aktivan) {
    const gradivoUputa = document.createElement("p");
    gradivoUputa.className = "meta gradivo-uputa";
    gradivoUputa.textContent = t("Tekst lekcije za samostalno učenje. Na času prvo tab Diskusija.");
    prikaz.append(gradivoUputa);
  }
  if (blok.tekst) prikaz.append(...cvoroviProze(blok.tekst, dijagrami));
  else if (urediSadrzaj.aktivan) {
    const prazno = document.createElement("p");
    prazno.className = "kljucna-prazno";
    prazno.textContent = placeholderSekcije(blok);
    prikaz.append(prazno);
  }
  return prikaz;
}

function prikazHighlighta(blok, dijagrami) {
  const kljucna = blok.uloga === "kljucna";
  const telo = document.createElement("div");
  const tekst = blok.tekst || (urediSadrzaj.aktivan && kljucna ? t("Upišite jednu jasnu misao koju student pamti posle ovog koraka.") : "");
  if (!blok.tekst && urediSadrzaj.aktivan) telo.className = "kljucna-prazno";
  if (tekst) telo.append(...cvoroviProze(tekst, dijagrami));
  else if (urediSadrzaj.aktivan) telo.textContent = placeholderSekcije(blok);
  return telo;
}

function veziListu(sirovi, lista, polje) {
  return () => {
    materijalizuj(sirovi, lista, polje);
    if (polje === "diskusija") uskladiDiskusiju(sirovi);
    else uskladiNasledjenaPolja(sirovi);
  };
}

function stavkaSaIkonom(ikonaIme, natpis, onClick, klasa = "") {
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.setAttribute("role", "menuitem");
  dugme.className = klasa ? `sekcija-vrsta ${klasa}` : "sekcija-vrsta";
  saIkonom(dugme, ikonaIme, natpis);
  dugme.addEventListener("click", (dogadjaj) => {
    dogadjaj.stopPropagation();
    onClick();
  });
  return dugme;
}

function meniVrsta(dugme, onIzbor, vrste = VRSTE_SEKCIJE) {
  const panel = document.createElement("div");
  panel.className = "meni-pitanja sekcija-meni";
  panel.hidden = true;
  panel.setAttribute("role", "menu");
  const dugmad = vrste.map((vrsta) => stavkaSaIkonom(vrsta.ikona, vrsta.natpis, () => onIzbor(vrsta), "sekcija-vrsta"));
  panel.append(...dugmad);
  const omot = document.createElement("div");
  omot.className = "sekcija-meni-omot";
  omot.append(dugme, panel);
  napraviPadajucu({ dugme, panel, stavke: () => dugmad });
  return omot;
}

function kljucBloka(prefiks, blok) {
  return kljucPolja(cas, indeksKoraka(), `${prefiks}:${blok.id}`);
}

function bezOlovke() {
  return { umestoOlovke: () => null };
}

function idPitanja(blok) {
  return `${cas}:${indeksKoraka()}:${blok.id}`;
}

function natpisOpcije(tekst) {
  const frag = document.createDocumentFragment();
  for (const deo of deloviReda(tekst)) {
    if (deo.kod) {
      const kod = document.createElement("code");
      kod.textContent = deo.tekst;
      frag.append(kod);
    } else if (deo.jako) {
      const jako = document.createElement("strong");
      jako.textContent = deo.tekst;
      frag.append(jako);
    } else frag.append(document.createTextNode(deo.tekst));
  }
  return frag;
}

function domIdPitanja(blok, sufiks) {
  const osnova = `${cas}-${indeksKoraka()}-${String(blok.id).replace(/[^a-z0-9_-]/gi, "-")}`;
  return sufiks ? `pitanje-${sufiks}-${osnova}` : `pitanje-okidac-${osnova}`;
}

function prikazPitanja(blok, oznaka = "", dijagrami = []) {
  const kljuc = idPitanja(blok);
  const otvoreno = objasnjenjePoKoraku.get(kljuc) === true;
  const izbor = blok.oblik === "izbor";
  const odgovor = blok.odgovor || "";
  const { naslov, telo: teloPitanja } = podeliPitanje(bezRucneNumeracije(blok.tekst));
  const pitanjeUnutra = document.createElement("section");
  pitanjeUnutra.className = "pitanje-blok";
  const pitanje = document.createElement("h3");
  if (oznaka) {
    const broj = document.createElement("span");
    broj.className = "pitanje-broj";
    broj.textContent = oznaka;
    pitanje.append(broj);
  }
  if (naslov) {
    if (oznaka) pitanje.append(document.createTextNode(" "));
    pitanje.append(cvorDelova(deloviReda(naslov)));
  }
  else if (urediSadrzaj.aktivan) {
    if (oznaka) pitanje.append(document.createTextNode(" "));
    const prazno = document.createElement("span");
    prazno.className = "meta";
    prazno.textContent = t("Novo pitanje");
    pitanje.append(prazno);
  }
  const mozeOtvoriti = izbor ? true : Boolean(odgovor || blok.analiza);
  const red = document.createElement("div");
  red.className = mozeOtvoriti ? "pitanje-red otkriva" : "pitanje-red";
  if (mozeOtvoriti && otvoreno) red.classList.add("otvoreno");
  const znak = ikonica("question");
  if (znak) {
    const omotZnaka = document.createElement("span");
    omotZnaka.className = "pitanje-znak";
    omotZnaka.setAttribute("aria-hidden", "true");
    omotZnaka.append(znak);
    red.append(omotZnaka);
  }
  red.append(pitanje);
  const domId = domIdPitanja(blok);
  if (mozeOtvoriti) {
    const lampica = document.createElement("span");
    lampica.className = "odgovor-ikona";
    lampica.setAttribute("aria-hidden", "true");
    const sijalica = ikonica("lightbulb");
    if (sijalica) lampica.append(sijalica);
    red.append(lampica);
    const okidac = document.createElement("button");
    okidac.type = "button";
    okidac.id = domId;
    okidac.className = "pitanje-okidac";
    okidac.setAttribute("aria-expanded", String(otvoreno));
    okidac.setAttribute("aria-label", otvoreno ? t("Sakrij odgovor") : t("Prikaži odgovor"));
    red.append(okidac);
    red.addEventListener("click", (e) => {
      if (e.target.closest(".pojam-crta")) return;
      if (otvoreno) {
        objasnjenjePoKoraku.delete(kljuc);
        objasnjenjePoKoraku.delete(`${kljuc}:dodatno`);
      } else objasnjenjePoKoraku.set(kljuc, true);
      renderLecture();
      document.getElementById(domId)?.focus();
    });
  }
  pitanjeUnutra.append(red);
  if (teloPitanja) {
    const telo = document.createElement("div");
    telo.className = "pitanje-telo";
    telo.append(...cvoroviSaOgradama(teloPitanja, dijagrami));
    pitanjeUnutra.append(telo);
  }
  const vidi = otvoreno || urediSadrzaj.aktivan;
  if (izbor && vidi) {
    const kratke = document.createElement("div");
    kratke.className = "opcije-mreza";
    kratke.dataset.kviz = "korak";
    const izabran = izborKoraka.get(kljuc) || "";
    for (const opt of blok.opcije || []) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.dataset.key = opt.key;
      const znakOdgovora = ikonaOdgovora(otvoreno, izabran, opt);
      if (znakOdgovora) button.append(znakOdgovora);
      const natpis = document.createElement("span");
      natpis.append(document.createTextNode(`${opt.key}. `), natpisOpcije(opt.text));
      button.append(natpis);
      if (opt.key === izabran) button.classList.add("izabrano");
      if (otvoreno && opt.ok) button.classList.add("holds");
      if (otvoreno) {
        const why = document.createElement("p");
        why.className = "why";
        why.textContent = opt.why;
        button.append(why);
      }
      button.addEventListener("click", () => {
        izborKoraka.set(kljuc, opt.key);
        renderLecture();
      });
      kratke.append(button);
    }
    pitanjeUnutra.append(kratke);
  }
  if (!izbor && vidi) {
    const telo = document.createElement("div");
    telo.id = `odgovor-${domId}`;
    telo.className = odgovor ? "odgovor-tekst" : "odgovor-tekst meta";
    if (mozeOtvoriti) red.querySelector(".pitanje-okidac")?.setAttribute("aria-controls", telo.id);
    if (odgovor) telo.append(...cvoroviSaOgradama(odgovor, dijagrami));
    else telo.textContent = t("Nema odgovora.");
    pitanjeUnutra.append(telo);
  }
  if (vidi && blok.analiza) {
    const okvir = document.createElement("div");
    okvir.className = "odgovor-tekst obrazlozenje-tekst";
    const natpis = document.createElement("p");
    natpis.className = "obrazlozenje-natpis";
    saIkonom(natpis, "book-open", "");
    const rec = document.createElement("strong");
    rec.textContent = t("Obrazloženje");
    natpis.append(rec);
    okvir.append(natpis, ...cvoroviSaOgradama(blok.analiza, dijagrami));
    pitanjeUnutra.append(okvir);
  } else if (izbor && vidi && urediSadrzaj.aktivan) {
    const prazno = document.createElement("p");
    prazno.className = "meta";
    prazno.textContent = t("Nema obrazloženja — dodajte ga kroz Uredi.");
    pitanjeUnutra.append(prazno);
  }
  if (vidi && blok.dodatno) pitanjeUnutra.append(prikazDodatnog(blok, kljuc, dijagrami));
  return pitanjeUnutra;
}

function prikazDodatnog(blok, kljuc, dijagrami = []) {
  const kljucDodatnog = `${kljuc}:dodatno`;
  const otvoreno = objasnjenjePoKoraku.get(kljucDodatnog) === true;
  const odgovor = blok.dodatniOdgovor || "";
  const { naslov, telo: teloPitanja } = podeliPitanje(blok.dodatno);
  const omot = document.createElement("div");
  omot.className = "pitanje-blok pitanje-dodatno";
  const pitanje = document.createElement("h3");
  if (naslov) pitanje.append(cvorDelova(deloviReda(naslov)));
  const mozeOtvoriti = Boolean(odgovor);
  const red = document.createElement("div");
  red.className = mozeOtvoriti ? "pitanje-red otkriva" : "pitanje-red";
  if (mozeOtvoriti && otvoreno) red.classList.add("otvoreno");
  const znak = ikonica("question-plus");
  if (znak) {
    const omotZnaka = document.createElement("span");
    omotZnaka.className = "pitanje-znak";
    omotZnaka.setAttribute("aria-hidden", "true");
    omotZnaka.append(znak);
    red.append(omotZnaka);
  }
  red.append(pitanje);
  const domId = domIdPitanja(blok, "dodatno");
  if (mozeOtvoriti) {
    const lampica = document.createElement("span");
    lampica.className = "odgovor-ikona";
    lampica.setAttribute("aria-hidden", "true");
    const sijalica = ikonica("lightbulb");
    if (sijalica) lampica.append(sijalica);
    red.append(lampica);
    const okidac = document.createElement("button");
    okidac.type = "button";
    okidac.id = domId;
    okidac.className = "pitanje-okidac";
    okidac.setAttribute("aria-expanded", String(otvoreno));
    okidac.setAttribute("aria-label", otvoreno ? t("Sakrij odgovor") : t("Prikaži odgovor"));
    red.append(okidac);
    red.addEventListener("click", (e) => {
      if (e.target.closest(".pojam-crta")) return;
      if (otvoreno) objasnjenjePoKoraku.delete(kljucDodatnog);
      else objasnjenjePoKoraku.set(kljucDodatnog, true);
      renderLecture();
      document.getElementById(domId)?.focus();
    });
  }
  omot.append(red);
  if (teloPitanja) {
    const telo = document.createElement("div");
    telo.className = "pitanje-telo";
    telo.append(...cvoroviSaOgradama(teloPitanja, dijagrami));
    omot.append(telo);
  }
  const vidiOdgovor = otvoreno || urediSadrzaj.aktivan;
  if (vidiOdgovor) {
    const telo = document.createElement("div");
    telo.id = `odgovor-${domId}`;
    telo.className = odgovor ? "odgovor-tekst" : "odgovor-tekst meta";
    red.querySelector(".pitanje-okidac")?.setAttribute("aria-controls", telo.id);
    if (odgovor) telo.append(...cvoroviSaOgradama(odgovor, dijagrami));
    else telo.textContent = t("Nema odgovora.");
    omot.append(telo);
  }
  return omot;
}

function teloSekcije(sirovi, blok, dijagrami, prviTekst, vezi, prefiks, crtez, oznaka = "") {
  const id = kljucBloka(prefiks, blok);
  if (blok.vrsta === "pitanje") {
    return omotUredjivog(
      urediSadrzaj,
      id,
      prikazPitanja(blok, oznaka, dijagrami),
      () => uredjivacSekcije(sirovi, blok, vezi, oznaka),
      bezOlovke(),
    );
  }
  if (blok.vrsta === "highlight") {
    const kljucna = blok.uloga === "kljucna";
    const okvir = document.createElement("aside");
    okvir.className = kljucna ? "kljucna" : "highlight";
    const znak = document.createElement("span");
    znak.className = "highlight-ikona";
    const ikona = ikonica(ikonaSekcije(blok));
    if (ikona) znak.append(ikona);
    const telo = document.createElement("div");
    telo.className = "highlight-sadrzaj";
    if (!kljucna) {
      const naslov = document.createElement("strong");
      naslov.textContent = natpisSekcije(blok);
      telo.append(naslov);
    }
    telo.append(omotUredjivog(urediSadrzaj, id, prikazHighlighta(blok, dijagrami), () => uredjivacSekcije(sirovi, blok, vezi), bezOlovke()));
    okvir.append(znak, telo);
    return okvir;
  }
  if (blok.vrsta === "tekst") {
    return omotUredjivog(urediSadrzaj, id, prikazTekstSekcije(blok, dijagrami, prviTekst), () => uredjivacSekcije(sirovi, blok, vezi), bezOlovke());
  }
  if (blok.vrsta === "mermaid") {
    return omotUredjivog(urediSadrzaj, id, prikazMermaida(blok, dijagrami, crtez), () => uredjivacSekcije(sirovi, blok, vezi), bezOlovke());
  }
  if (blok.vrsta === "struktura") {
    return omotUredjivog(urediSadrzaj, id, prikazStrukture(blok), () => uredjivacSekcije(sirovi, blok, vezi), bezOlovke());
  }
  if (blok.vrsta === "raspored") {
    return omotUredjivog(urediSadrzaj, id, prikazRasporeda(blok, dijagrami), () => uredjivacSekcije(sirovi, blok, vezi), bezOlovke());
  }
  const natpis = blok.vrsta === "kod" ? naslovKoda(blok) : natpisSekcije(blok);
  const kartica = nacrtajTekstBloka(blok.tekst || "", natpis, ikonaSekcije(blok), blok.vrsta === "kod" ? blok.jezik : "");
  if (blok.vrsta === "kod" && !natpis) {
    const znak = kartica.querySelector("header span");
    znak?.setAttribute("role", "img");
    znak?.setAttribute("aria-label", t("Kod"));
  }
  if (blok.vrsta === "kod") {
    const boja = document.createElement("div");
    boja.className = "isecak-akcije";
    boja.append(prekidacPozadineKoda());
    kartica.querySelector("header")?.append(boja);
  }
  return omotUredjivog(urediSadrzaj, id, kartica, () => uredjivacSekcije(sirovi, blok, vezi), bezOlovke());
}

function temaKodaSada() {
  return temaKodaIz(lokalno.stanje().podesavanja.pozadinaKoda);
}

function postaviTemuKoda(vrednost) {
  const sledeca = temaKodaIz(vrednost);
  document.documentElement.dataset.temaKoda = sledeca;
  if (lokalno.stanje().podesavanja.pozadinaKoda !== sledeca) {
    lokalno.promeni((stanje) => postaviPodesavanje(stanje, "pozadinaKoda", sledeca));
  }
  for (const izbor of document.querySelectorAll(".kod-boja select")) izbor.value = sledeca;
}

function prekidacPozadineKoda() {
  const grupa = document.createElement("div");
  grupa.className = "kod-boja";
  const natpis = document.createElement("label");
  natpis.append(document.createTextNode(t("Boje")));
  const izbor = document.createElement("select");
  izbor.setAttribute("aria-label", t("Tema bojenja koda"));
  const sada = temaKodaSada();
  for (const [tamna, naslov] of [[false, t("Svetle")], [true, t("Tamne")]]) {
    const grupaOpcija = document.createElement("optgroup");
    grupaOpcija.label = naslov;
    for (const tema of TEME_KODA.filter((stavka) => stavka.tamna === tamna)) {
      const opcija = document.createElement("option");
      opcija.value = tema.id;
      opcija.textContent = tema.natpis;
      grupaOpcija.append(opcija);
    }
    izbor.append(grupaOpcija);
  }
  izbor.value = sada;
  izbor.addEventListener("change", () => postaviTemuKoda(izbor.value));
  natpis.append(izbor);
  grupa.append(natpis);
  return grupa;
}

function veziPrevlacenje(rucica, omot, lista, blok, polje) {
  rucica.addEventListener("pointerdown", (dogadjaj) => {
    if (dogadjaj.button !== 0) return;
    dogadjaj.preventDefault();
    try { rucica.setPointerCapture(dogadjaj.pointerId); } catch { /* pokazivač nije uhvaćen */ }
    const pocetak = dogadjaj.clientY;
    let pomeren = false;
    const ocisti = () => {
      document.querySelectorAll(".sekcija-lekcije").forEach((el) => {
        el.classList.remove("sekcija-cilj-iznad", "sekcija-cilj-ispod", "sekcija-prevlaci");
      });
    };
    const pomeri = (ev) => {
      if (Math.abs(ev.clientY - pocetak) > 3) pomeren = true;
      ocisti();
      omot.classList.add("sekcija-prevlaci");
      const cilj = [...document.querySelectorAll(".sekcija-lekcije")].find((el) => {
        if (el === omot) return false;
        const okvir = el.getBoundingClientRect();
        return ev.clientY >= okvir.top && ev.clientY <= okvir.bottom;
      });
      if (!cilj) return;
      const okvir = cilj.getBoundingClientRect();
      cilj.classList.add(ev.clientY < okvir.top + okvir.height / 2 ? "sekcija-cilj-iznad" : "sekcija-cilj-ispod");
    };
    const pusti = () => {
      document.removeEventListener("pointermove", pomeri);
      document.removeEventListener("pointerup", pusti);
      document.removeEventListener("pointercancel", pusti);
      const oznaka = document.querySelector(".sekcija-cilj-iznad, .sekcija-cilj-ispod");
      const iznad = Boolean(oznaka?.classList.contains("sekcija-cilj-iznad"));
      const ciljId = oznaka?.dataset.id || "";
      ocisti();
      if (!pomeren || !ciljId) return;
      void izmeniTekuciKorak((tema, korakIndeks) => (
        spustiSekciju(tema.steps[korakIndeks], lista, blok.id, ciljId, iznad, polje) < 0 ? -1 : korakIndeks
      ));
    };
    document.addEventListener("pointermove", pomeri);
    document.addEventListener("pointerup", pusti);
    document.addEventListener("pointercancel", pusti);
  });
}

function kontroleSekcije(sirovi, lista, blok, omot, { polje, vrste, prefiks }) {
  const rucice = document.createElement("div");
  rucice.className = "sekcija-rucice";
  const rucica = document.createElement("button");
  rucica.type = "button";
  rucica.className = "sekcija-rucica";
  rucica.setAttribute("aria-label", t("Prevuci sekciju"));
  rucica.title = t("Prevuci sekciju");
  const grip = ikonica("grip-vertical");
  if (grip) rucica.append(grip);
  veziPrevlacenje(rucica, omot, lista, blok, polje);
  const plus = document.createElement("button");
  plus.type = "button";
  plus.className = "sekcija-plus";
  plus.setAttribute("aria-haspopup", "menu");
  plus.setAttribute("aria-expanded", "false");
  plus.setAttribute("aria-label", t("Ubaci sekciju ispod"));
  plus.title = t("Ubaci sekciju ispod");
  const znakPlus = ikonica("plus");
  if (znakPlus) plus.append(znakPlus);
  const ubaci = (vrsta) => {
    void izmeniTekuciKorak((tema, korakIndeks) => {
      const id = ubaciSekciju(tema.steps[korakIndeks], lista, blok.id, vrsta, "posle", polje);
      if (!id) return -1;
      urediSadrzaj.otvori(kljucPolja(cas, korakIndeks, `${prefiks}:${id}`));
      return korakIndeks;
    });
  };
  rucice.append(meniVrsta(plus, ubaci, vrste), rucica);
  const jos = document.createElement("button");
  jos.type = "button";
  jos.className = "sekcija-jos";
  jos.setAttribute("aria-haspopup", "menu");
  jos.setAttribute("aria-expanded", "false");
  jos.setAttribute("aria-label", t("Opcije sekcije"));
  jos.title = t("Opcije sekcije");
  const tacke = ikonica("ellipsis");
  if (tacke) jos.append(tacke);
  const panel = document.createElement("div");
  panel.className = "meni-pitanja sekcija-meni";
  panel.hidden = true;
  panel.setAttribute("role", "menu");
  let trenutne = [];
  const postavi = (dugmad) => {
    trenutne = dugmad;
    panel.replaceChildren(...dugmad);
  };
  const prikaziVrste = (natpis, gde) => {
    postavi([
      stavkaSaIkonom("chevron-left", natpis, prikaziKoren),
      ...vrste.map((vrsta) => stavkaSaIkonom(vrsta.ikona, vrsta.natpis, () => {
        void izmeniTekuciKorak((tema, korakIndeks) => {
          const korak = tema.steps[korakIndeks];
          if (gde === "tip") {
            return promeniVrstuSekcije(korak, lista, blok.id, vrsta, polje) < 0 ? -1 : korakIndeks;
          }
          const id = ubaciSekciju(korak, lista, blok.id, vrsta, gde, polje);
          if (!id) return -1;
          urediSadrzaj.otvori(kljucPolja(cas, korakIndeks, `${prefiks}:${id}`));
          return korakIndeks;
        });
      }, "sekcija-vrsta")),
    ]);
  };
  const otvoriUredjivanje = () => {
    urediSadrzaj.otvori(kljucBloka(prefiks, blok));
    urediSadrzaj.osvezi?.();
  };
  const prikaziKoren = () => {
    postavi([
      stavkaSaIkonom("pencil", t("Uredi"), otvoriUredjivanje),
      stavkaSaIkonom("refresh-cw", t("Promeni tip"), () => prikaziVrste(t("Promeni tip"), "tip")),
      stavkaSaIkonom("list-plus", t("Ubaci ispred"), () => prikaziVrste(t("Ubaci ispred"), "pre")),
      stavkaSaIkonom("list-plus", t("Ubaci iza"), () => prikaziVrste(t("Ubaci iza"), "posle")),
      stavkaSaIkonom("trash", t("Obriši"), () => {
        void izmeniTekuciKorak((tema, korakIndeks) => {
          const korak = tema.steps[korakIndeks];
          materijalizuj(korak, lista, polje);
          urediSadrzaj.zatvori(kljucBloka(prefiks, blok));
          return obrisiSekciju(korak, blok.id, polje) < 0 ? -1 : korakIndeks;
        });
      }, "opasno"),
    ]);
  };
  prikaziKoren();
  const josOmot = document.createElement("div");
  josOmot.className = "sekcija-jos-omot";
  josOmot.append(jos, panel);
  napraviPadajucu({
    dugme: jos,
    panel,
    stavke: () => trenutne,
    naOtvori: prikaziKoren,
  });
  const akcije = document.createElement("div");
  akcije.className = "sekcija-akcije";
  akcije.append(dugmeUredi(t`Uredi: ${natpisSekcije(blok)}`, otvoriUredjivanje), josOmot);
  return [rucice, akcije];
}

function nacrtajSekcije(sirovi, lista, dijagrami, opcije = {}) {
  const polje = opcije.polje || "blokovi";
  const vrste = opcije.vrste || VRSTE_SEKCIJE;
  const prefiks = opcije.prefiks || "sekcija";
  const uputa = opcije.uputa !== false;
  const crtez = opcije.crtez;
  const brojKoraka = opcije.brojKoraka || indeksKoraka() + 1;
  const vezi = veziListu(sirovi, lista, polje);
  let prviTekst = true;
  let redniPitanja = 0;
  return lista.map((blok) => {
    const omot = document.createElement("div");
    omot.className = "sekcija-lekcije";
    omot.dataset.vrsta = blok.vrsta;
    omot.dataset.id = blok.id;
    if (blok.oblik) omot.dataset.oblik = blok.oblik;
    if (urediSadrzaj.aktivan && sirovi) {
      const [rucice, akcije] = kontroleSekcije(sirovi, lista, blok, omot, { polje, vrste, prefiks });
      omot.append(rucice, akcije);
    }
    const prvi = uputa && prviTekst && blok.vrsta === "tekst" && blok.veza !== "prica";
    const oznaka = blok.vrsta === "pitanje" ? oznakaPitanja(brojKoraka, ++redniPitanja) : "";
    omot.append(teloSekcije(sirovi, blok, dijagrami, prvi, vezi, prefiks, crtez, oznaka));
    if (blok.vrsta === "tekst") prviTekst = false;
    return omot;
  });
}

function meniDodajSekciju(lista, opcije = {}) {
  const polje = opcije.polje || "blokovi";
  const vrste = opcije.vrste || VRSTE_SEKCIJE;
  const prefiks = opcije.prefiks || "sekcija";
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "dodaj-sekciju";
  dugme.setAttribute("aria-haspopup", "menu");
  dugme.setAttribute("aria-expanded", "false");
  saIkonom(dugme, "plus", t("Dodaj sekciju"));
  const omot = meniVrsta(dugme, (vrsta) => {
    void izmeniTekuciKorak((tema, korakIndeks) => {
      const id = ubaciSekciju(tema.steps[korakIndeks], lista, null, vrsta, "kraj", polje);
      if (!id) return -1;
      urediSadrzaj.otvori(kljucPolja(cas, korakIndeks, `${prefiks}:${id}`));
      return korakIndeks;
    });
  }, vrste);
  omot.classList.add("dodaj-sekciju-omot");
  return omot;
}

function dugmeTrake(ime, natpis, onClick, disabled) {
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "traka-ikona";
  dugme.setAttribute("aria-label", natpis);
  dugme.title = natpis;
  saIkonom(dugme, ime, "");
  dugme.disabled = disabled;
  dugme.addEventListener("click", onClick);
  return dugme;
}

function grupaTrake(natpis, dugmad) {
  const grupa = document.createElement("div");
  grupa.className = "traka-grupa";
  grupa.setAttribute("role", "group");
  grupa.setAttribute("aria-label", natpis);
  const oznaka = document.createElement("span");
  oznaka.className = "traka-oznaka";
  oznaka.textContent = natpis;
  grupa.append(oznaka, ...dugmad);
  return grupa;
}

function razdelnikTrake() {
  const linija = document.createElement("span");
  linija.className = "traka-razdelnik";
  linija.setAttribute("aria-hidden", "true");
  return linija;
}

function ikonaStanja() {
  const stanje = znakStanja(urediSadrzaj);
  const omot = document.createElement("span");
  omot.className = `stanje-ikona ${stanje.vrsta}`;
  omot.setAttribute("role", "img");
  omot.setAttribute("aria-label", stanje.natpis);
  omot.title = stanje.natpis;
  const znak = ikonica(stanje.ikona);
  if (znak) omot.append(znak);
  return omot;
}

function osveziTrakuUredjivanja() {
  let trakaUredjivanja = document.querySelector("#traka-uredjivanja");
  if (!urediSadrzaj.aktivan) {
    trakaUredjivanja?.remove();
    document.body.classList.remove("rezim-uredjivanja");
    return;
  }
  document.body.classList.add("rezim-uredjivanja");
  if (!trakaUredjivanja) {
    trakaUredjivanja = document.createElement("div");
    trakaUredjivanja.id = "traka-uredjivanja";
    trakaUredjivanja.className = "traka-uredjivanja";
    document.querySelector(".top").after(trakaUredjivanja);
  }
  trakaUredjivanja.replaceChildren();
  const natpis = document.createElement("p");
  natpis.textContent = t("Režim uređivanja");
  const zauzeto = urediSadrzaj.sacuvava;
  const tema = uvod ? null : sirovaTema(cas);
  const imaKorak = Boolean(tema?.steps?.length);
  const indeks = tema ? Math.min(indeksKoraka(), tema.steps.length - 1) : 0;
  const unazad = dugmeTrake("undo-2", t("Opozovi"), () => {
    void korakIstorije(true);
  }, zauzeto || !urediSadrzaj.istorija.mozeUnazad());
  const napred = dugmeTrake("redo-2", t("Ponovi"), () => {
    void korakIstorije(false);
  }, zauzeto || !urediSadrzaj.istorija.mozeNapred());
  const koraci = grupaTrake(t("Koraci"), [
    dugmeTrake("chevron-left", t("Premesti ulevo"), () => {
      void izmeniTekuciKorak((sirova, i) => pomeriKorak(sirova, i, -1));
    }, zauzeto || !imaKorak || indeks === 0),
    dugmeTrake("chevron-right", t("Premesti udesno"), () => {
      void izmeniTekuciKorak((sirova, i) => pomeriKorak(sirova, i, 1));
    }, zauzeto || !imaKorak || indeks >= tema.steps.length - 1),
    dugmeTrake("trash", t("Obriši korak"), () => {
      void izmeniTekuciKorak((sirova, i) => obrisiKorak(sirova, i));
    }, zauzeto || !tema || tema.steps.length < 2),
    dugmeTrake("plus", t("Dodaj korak"), () => {
      void izmeniTekuciKorak((sirova) => dodajKorakNaKraj(sirova));
    }, zauzeto || !imaKorak),
    dugmeTrake("list-plus", t("Ubaci korak"), () => {
      void izmeniTekuciKorak((sirova, i) => ubaciKorak(sirova, i));
    }, zauzeto || !imaKorak),
  ]);
  trakaUredjivanja.append(natpis, unazad, napred, razdelnikTrake(), koraci, ikonaStanja());
}

let toastZatvaranje = 0;

function zatvoriToast() {
  window.clearTimeout(toastZatvaranje);
  document.querySelector("#toast-greska")?.remove();
}

async function kopirajUMedjuspremnik(tekst) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(tekst);
      return true;
    } catch {
      /* pregledač je odbio clipboard, pa ide izbor u polju */
    }
  }
  const polje = document.createElement("textarea");
  polje.value = tekst;
  polje.setAttribute("readonly", "");
  polje.style.position = "fixed";
  polje.style.opacity = "0";
  document.body.append(polje);
  polje.select();
  let uspelo = false;
  try {
    uspelo = document.execCommand("copy");
  } catch {
    uspelo = false;
  }
  polje.remove();
  return uspelo;
}

function pokaziToastGreske(poruka, izvestaj) {
  zatvoriToast();
  const toast = document.createElement("div");
  toast.id = "toast-greska";
  toast.className = "toast-greska";
  toast.setAttribute("role", "alert");
  const tekst = document.createElement("p");
  tekst.textContent = poruka;
  const kopiraj = document.createElement("button");
  kopiraj.type = "button";
  kopiraj.className = "toast-kopiraj";
  kopiraj.setAttribute("aria-label", t("Kopiraj detalje greške"));
  kopiraj.title = t("Kopiraj detalje greške");
  saIkonom(kopiraj, "copy", "");
  if (!kopiraj.querySelector(".ikona")) kopiraj.textContent = t("Kopiraj");
  kopiraj.addEventListener("click", async (dogadjaj) => {
    dogadjaj.stopPropagation();
    const uspelo = await kopirajUMedjuspremnik(izvestaj);
    if (!uspelo) {
      kopiraj.setAttribute("aria-label", t("Kopiranje nije uspelo"));
      return;
    }
    kopiraj.setAttribute("aria-label", t("Detalji su kopirani"));
    kopiraj.title = t("Detalji su kopirani");
    saIkonom(kopiraj, "check", "");
  });
  toast.addEventListener("click", () => zatvoriToast());
  toast.append(tekst, kopiraj);
  document.body.append(toast);
  toastZatvaranje = window.setTimeout(zatvoriToast, 3000);
}

function zapamtiGresku(greska) {
  const poruka = greska?.message || t("Greška pri čuvanju.");
  urediSadrzaj.greska = poruka;
  pokaziToastGreske(poruka, greska?.detalji || poruka);
}

async function upisiKursNaServer() {
  dokument.trajanjeTema = dokument.teme.length;
  await sacuvajKursNaServeru(dokument);
  urediSadrzaj.istorija.osveziReferencu();
  urediSadrzaj.prljavo = false;
  urediSadrzaj.greska = "";
  zatvoriToast();
}

let redUpisa = Promise.resolve();
let revizijaNacrta = 0;
let tajmerNacrta = 0;
let snimioNacrt = false;

function uReduUpisa(radnja) {
  const rezultat = redUpisa.then(radnja, radnja);
  redUpisa = rezultat.then(() => {}, () => {});
  return rezultat;
}

function zakaziUpisNacrta() {
  if (!urediSadrzaj.aktivan) return;
  revizijaNacrta += 1;
  const revizija = revizijaNacrta;
  urediSadrzaj.nesacuvano = true;
  urediSadrzaj.greska = "";
  osveziTrakuUredjivanja();
  window.clearTimeout(tajmerNacrta);
  tajmerNacrta = window.setTimeout(() => {
    void uReduUpisa(() => upisiNacrte(revizija));
  }, 250);
}

async function upisiNacrte(revizija) {
  if (!urediSadrzaj.aktivan) return;
  const lista = [...urediSadrzaj.otvoreni.values()];
  const menjano = lista.some((info) => info.promenjeno?.());
  if (!menjano && !snimioNacrt) {
    if (revizija === revizijaNacrta) {
      urediSadrzaj.nesacuvano = false;
      osveziTrakuUredjivanja();
    }
    return;
  }
  if (!snimioNacrt) {
    urediSadrzaj.istorija.zabeleziPre();
    snimioNacrt = true;
  }
  for (const info of lista) info.primeni?.();
  urediSadrzaj.sacuvava = true;
  osveziTrakuUredjivanja();
  try {
    osveziLekcije();
    await upisiKursNaServer();
  } catch (greska) {
    zapamtiGresku(greska);
  } finally {
    urediSadrzaj.sacuvava = false;
    if (revizija === revizijaNacrta) urediSadrzaj.nesacuvano = Boolean(urediSadrzaj.greska);
    osveziTrakuUredjivanja();
  }
}

async function korakIstorije(unazad) {
  if (!urediSadrzaj.aktivan || urediSadrzaj.sacuvava) return;
  const pomereno = unazad
    ? urediSadrzaj.istorija.korakUnazad(dokument)
    : urediSadrzaj.istorija.korakNapred(dokument);
  if (!pomereno) return;
  urediSadrzaj.sacuvava = true;
  osveziTrakuUredjivanja();
  try {
    osveziLekcije();
    await upisiKursNaServer();
  } catch (greska) {
    zapamtiGresku(greska);
  } finally {
    urediSadrzaj.sacuvava = false;
    renderLecture();
  }
}

function zatvoriPolje(id) {
  urediSadrzaj.otvoreni.delete(id);
  urediSadrzaj.zatvori(id);
  if (urediSadrzaj.otvoreni.size === 0) snimioNacrt = false;
}

async function potvrdiIzmenuSadrzaja(info, id) {
  window.clearTimeout(tajmerNacrta);
  if (!urediSadrzaj.aktivan) return;
  await uReduUpisa(async () => {
    if (!info.promenjeno?.()) {
      zatvoriPolje(id);
      urediSadrzaj.nesacuvano = [...urediSadrzaj.otvoreni.values()].some((otvoreno) => otvoreno.promenjeno?.());
      renderLecture();
      return;
    }
    if (!snimioNacrt) {
      urediSadrzaj.istorija.zabeleziPre();
      snimioNacrt = true;
    }
    info.primeni?.();
    urediSadrzaj.sacuvava = true;
    osveziTrakuUredjivanja();
    try {
      osveziLekcije();
      await upisiKursNaServer();
      urediSadrzaj.nesacuvano = false;
    } catch (greska) {
      zapamtiGresku(greska);
      urediSadrzaj.nesacuvano = true;
    } finally {
      urediSadrzaj.sacuvava = false;
      zatvoriPolje(id);
      renderLecture();
    }
  });
}

async function otkaziIzmenu(id) {
  window.clearTimeout(tajmerNacrta);
  if (!urediSadrzaj.aktivan) return;
  await uReduUpisa(async () => {
    const info = urediSadrzaj.otvoreni.get(id);
    const vraceno = Boolean(info?.ponisti && (info.promenjeno?.() || snimioNacrt));
    if (vraceno) info.ponisti();
    zatvoriPolje(id);
    if (!vraceno) {
      urediSadrzaj.nesacuvano = [...urediSadrzaj.otvoreni.values()].some((otvoreno) => otvoreno.promenjeno?.());
      renderLecture();
      return;
    }
    urediSadrzaj.sacuvava = true;
    osveziTrakuUredjivanja();
    try {
      osveziLekcije();
      await upisiKursNaServer();
      urediSadrzaj.nesacuvano = false;
    } catch (greska) {
      zapamtiGresku(greska);
      urediSadrzaj.nesacuvano = true;
    } finally {
      urediSadrzaj.sacuvava = false;
      renderLecture();
    }
  });
}

async function sacuvajKurs() {
  if (!urediSadrzaj.aktivan || urediSadrzaj.sacuvava) return;
  urediSadrzaj.sacuvava = true;
  osveziTrakuUredjivanja();
  try {
    await upisiKursNaServer();
  } catch (greska) {
    zapamtiGresku(greska);
  } finally {
    urediSadrzaj.sacuvava = false;
    osveziTrakuUredjivanja();
  }
}

async function izmeniStrukturu(primeni) {
  if (!urediSadrzaj.aktivan || urediSadrzaj.sacuvava || uvod) return -1;
  const indeks = primeni();
  if (indeks < 0) return -1;
  urediSadrzaj.istorija.zabeleziPre();
  urediSadrzaj.sacuvava = true;
  osveziTrakuUredjivanja();
  try {
    osveziLekcije();
    await upisiKursNaServer();
  } catch (greska) {
    zapamtiGresku(greska);
  } finally {
    urediSadrzaj.sacuvava = false;
    renderLecture();
  }
  return indeks;
}

function izmeniTekuciKorak(primeni) {
  const tema = sirovaTema(cas);
  if (!tema) return;
  const i = Math.min(indeksKoraka(), tema.steps.length - 1);
  return izmeniStrukturu(() => {
    const indeks = primeni(tema, i);
    if (indeks >= 0) korakPoCasu.set(cas, indeks);
    return indeks;
  });
}


function nacrtajSkokKoraka(item, i) {
  if (!item?.steps || item.steps.length < 2) return null;
  const nav = document.createElement("nav");
  nav.className = "skok-koraka";
  nav.setAttribute("aria-label", t("Susedni koraci"));
  nav.append(
    dugmeSkoka(i > 0 ? item.steps[i - 1] : null, i - 1, "nazad"),
    dugmeSkoka(i < item.steps.length - 1 ? item.steps[i + 1] : null, i + 1, "dalje"),
  );
  return nav;
}

function dugmeSkoka(korak, indeks, smer) {
  const nazad = smer === "nazad";
  const natpis = nazad ? t("Prethodni") : t("Sledeći");
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = nazad ? "skok-koraka-dugme skok-koraka-nazad" : "skok-koraka-dugme skok-koraka-dalje";
  dugme.disabled = !korak;
  const tekst = document.createElement("span");
  tekst.className = "skok-koraka-tekst";
  const smerEl = document.createElement("span");
  smerEl.className = "skok-koraka-smer";
  smerEl.textContent = natpis;
  tekst.append(smerEl);
  if (korak) {
    const naslov = document.createElement("span");
    naslov.className = "skok-koraka-naslov";
    naslov.textContent = korak.naslov;
    tekst.append(naslov);
    dugme.title = korak.naslov;
    dugme.setAttribute("aria-label", `${natpis}: ${korak.naslov}`);
  } else dugme.setAttribute("aria-label", natpis);
  const znak = ikonica(nazad ? "chevron-left" : "chevron-right");
  if (nazad) {
    if (znak) dugme.append(znak);
    dugme.append(tekst);
  } else {
    dugme.append(tekst);
    if (znak) dugme.append(znak);
  }
  dugme.addEventListener("click", () => {
    if (!korak) return;
    korakPoCasu.set(cas, indeks);
    sakrijPanelSelekcije();
    renderLecture();
    const smanjeno = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smanjeno ? "auto" : "smooth" });
  });
  return dugme;
}

function vratiNaslovCasa() {
  const glava = document.querySelector(".cas-glava");
  const izbor = document.querySelector(".izbor-red");
  if (!glava || !naslovCasa || naslovCasa.parentElement === glava) return;
  glava.insertBefore(naslovCasa, izbor);
}

function ocistiBirac() {
  posmatracBiraca?.disconnect();
  posmatracBiraca = null;
  vratiNaslovCasa();
  biracMesto.replaceChildren();
}

function postaviRasporedBiraca(birac) {
  const traka = birac.querySelector(".birac-kontrola");
  posmatracBiraca?.disconnect();
  posmatracBiraca = null;
  if (!traka) return;
  const primeni = () => {
    const sirina = traka.getBoundingClientRect().width;
    if (sirina < 1) return;
    traka.dataset.raspored = rasporedBiraca(sirina);
  };
  posmatracBiraca = new ResizeObserver(primeni);
  posmatracBiraca.observe(traka);
  primeni();
}

function poravnajNazivKruga(naziv, sidro) {
  const margina = 8;
  if (!naziv.classList.contains("otvoren")) {
    naziv.classList.remove("ispod");
    naziv.style.left = "0px";
    naziv.style.top = "0px";
  }
  const kutija = naziv.getBoundingClientRect();
  const tacka = sidro.getBoundingClientRect();
  if (kutija.width < 1 || tacka.width < 1) return;
  if (tacka.bottom < 0 || tacka.top > window.innerHeight) {
    naziv.classList.remove("otvoren");
    return;
  }
  let left = tacka.left + tacka.width / 2 - kutija.width / 2;
  left = Math.max(margina, Math.min(left, window.innerWidth - kutija.width - margina));
  const iznad = tacka.top - kutija.height - 8;
  const ispod = iznad < margina;
  naziv.style.left = `${Math.round(left)}px`;
  naziv.style.top = `${Math.round(ispod ? tacka.bottom + 8 : iznad)}px`;
  const strelica = Math.max(12, Math.min(kutija.width - 12, tacka.left + tacka.width / 2 - left));
  naziv.style.setProperty("--strelica", `${Math.round(strelica)}px`);
  naziv.classList.toggle("ispod", ispod);
  naziv.classList.add("otvoren");
}

function sakrijNazivKruga(domacin, naziv) {
  if (domacin.matches(":hover") || domacin.matches(":focus-visible")) return;
  naziv.classList.remove("otvoren");
}

function osveziNazivKruga() {
  const naziv = document.querySelector(".birac-krug-naziv.otvoren");
  const sidro = naziv?.closest(".birac-krug-domacin");
  if (naziv && sidro) poravnajNazivKruga(naziv, sidro);
}

window.addEventListener("resize", osveziNazivKruga);
window.addEventListener("scroll", osveziNazivKruga, true);

function nacrtajBirac(item, i) {
  const korak = item.steps[i];
  const birac = document.createElement("div");
  birac.className = "birac";
  const prethodni = document.createElement("button");
  prethodni.type = "button";
  prethodni.className = "birac-nazad";
  prethodni.setAttribute("aria-label", t("Prethodni korak"));
  const levo = ikonica("chevron-left");
  if (levo) prethodni.append(levo);
  prethodni.disabled = i === 0;
  prethodni.addEventListener("click", () => {
    korakPoCasu.set(cas, i - 1);
    sakrijPanelSelekcije();
    renderLecture();
  });
  const identitet = document.createElement("div");
  identitet.className = "birac-identitet";
  const broj = document.createElement("p");
  broj.className = "korak";
  broj.textContent = t`Korak ${i + 1} od ${item.steps.length}`;
  const naslovBiraca = document.createElement("p");
  naslovBiraca.className = "birac-naslov";
  naslovBiraca.textContent = korak.naslov;
  identitet.append(broj, naslovBiraca);
  const akcije = document.createElement("div");
  akcije.className = "birac-akcije";
  const sviKoraci = document.createElement("button");
  sviKoraci.type = "button";
  sviKoraci.className = "birac-svi";
  sviKoraci.setAttribute("aria-haspopup", "listbox");
  sviKoraci.setAttribute("aria-expanded", "false");
  sviKoraci.setAttribute("aria-controls", "birac-meni");
  saIkonom(sviKoraci, "menu", t("Svi koraci"));
  const dole = ikonica("chevron-down");
  if (dole) sviKoraci.append(dole);
  const meni = document.createElement("ul");
  meni.id = "birac-meni";
  meni.className = "birac-meni";
  meni.hidden = true;
  meni.setAttribute("role", "listbox");
  item.steps.forEach((korakNed, ki) => {
    const li = document.createElement("li");
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.setAttribute("role", "option");
    dugme.textContent = `${ki + 1} ${korakNed.naslov}`;
    if (ki === i) dugme.setAttribute("aria-selected", "true");
    dugme.addEventListener("click", () => {
      korakPoCasu.set(cas, ki);
      sakrijPanelSelekcije();
      renderLecture();
    });
    li.append(dugme);
    meni.append(li);
  });
  sviKoraci.addEventListener("click", () => {
    meni.hidden = !meni.hidden;
    sviKoraci.setAttribute("aria-expanded", String(!meni.hidden));
    if (!meni.hidden) meni.querySelector("button")?.focus();
  });
  meni.addEventListener("keydown", (dogadjaj) => {
    const stavke = [...meni.querySelectorAll("button")];
    const trenutni = stavke.indexOf(document.activeElement);
    if (dogadjaj.key === "ArrowDown") {
      dogadjaj.preventDefault();
      stavke[Math.min(stavke.length - 1, Math.max(0, trenutni) + 1)]?.focus();
    } else if (dogadjaj.key === "ArrowUp") {
      dogadjaj.preventDefault();
      stavke[Math.max(0, trenutni - 1)]?.focus();
    } else if (dogadjaj.key === "Escape") {
      meni.hidden = true;
      sviKoraci.setAttribute("aria-expanded", "false");
      sviKoraci.focus();
    }
  });
  const daljeKorak = document.createElement("button");
  daljeKorak.type = "button";
  daljeKorak.className = "sledeci-korak";
  daljeKorak.classList.add("birac-dalje");
  daljeKorak.setAttribute("aria-label", t("Sledeći korak"));
  const desno = ikonica("chevron-right");
  if (desno) daljeKorak.append(desno);
  daljeKorak.disabled = i === item.steps.length - 1;
  daljeKorak.addEventListener("click", () => {
    korakPoCasu.set(cas, i + 1);
    sakrijPanelSelekcije();
    renderLecture();
  });
  akcije.append(sviKoraci, meni);
  const navigacija = document.createElement("div");
  navigacija.className = "birac-navigacija";
  navigacija.append(prethodni, daljeKorak);
  const krugovi = document.createElement("div");
  krugovi.className = "birac-krugovi";
  krugovi.setAttribute("role", "group");
  krugovi.setAttribute("aria-label", t("Koraci"));
  item.steps.forEach((korakNed, ki) => {
    const domacin = document.createElement("button");
    domacin.type = "button";
    domacin.className = "birac-krug-domacin";
    domacin.setAttribute("aria-label", `${ki + 1} ${korakNed.naslov}`);
    if (ki === i) domacin.setAttribute("aria-current", "step");
    domacin.addEventListener("click", () => {
      korakPoCasu.set(cas, ki);
      sakrijPanelSelekcije();
      renderLecture();
    });
    const krug = document.createElement("span");
    krug.className = ki <= i ? "birac-krug birac-krug-dosegnut" : "birac-krug birac-krug-buduci";
    domacin.append(krug);
    if (korakNed.naslov) {
      const naziv = document.createElement("span");
      naziv.className = "birac-krug-naziv";
      naziv.setAttribute("aria-hidden", "true");
      naziv.textContent = korakNed.naslov;
      krug.append(naziv);
      const poravnaj = () => poravnajNazivKruga(naziv, domacin);
      const sakrij = () => sakrijNazivKruga(domacin, naziv);
      domacin.addEventListener("pointerenter", poravnaj);
      domacin.addEventListener("pointerleave", sakrij);
      domacin.addEventListener("focus", poravnaj);
      domacin.addEventListener("blur", sakrij);
    }
    krugovi.append(domacin);
  });
  const kruznici = document.createElement("div");
  kruznici.className = "birac-kruznici";
  kruznici.append(krugovi);
  const sredina = document.createElement("div");
  sredina.className = "birac-sredina";
  sredina.append(kruznici, akcije);
  const traka = document.createElement("div");
  traka.className = "birac-kontrola";
  traka.append(identitet, sredina, navigacija);
  const temaOznaka = document.createElement("p");
  temaOznaka.className = "birac-tema";
  temaOznaka.textContent = t`Tema ${item.n}`;
  naslovCasa.textContent = item.title;
  birac.append(temaOznaka, naslovCasa, traka);
  return birac;
}

function nacrtajZaglavlje() {
  document.querySelector("#naslov-kursa").textContent = dokument.naslov;
  document.querySelector("#ustanova").textContent = dokument.ustanova;
  document.querySelector("#ustanova-red").textContent = dokument.ustanovaRed;
  const grb = putanjaAseta(dokument.grb);
  if (grb) document.querySelector("#grb").src = grb;
  document.querySelector("#oznaka").textContent = dokument.oznaka;
}

function stavkaUvod(naslov, telo) {
  const blok = document.createElement("section");
  blok.className = "uvod-blok";
  const h = document.createElement("h2");
  h.textContent = naslov;
  blok.append(h, telo);
  return blok;
}

function nacrtajUvod() {
  const podaci = dokument.uvod || {};
  document.title = dokument.naslov;
  nacrtajZaglavlje();
  trakaCasa.osvezi({ uvod: true, teme: lectures, cas, i: 0, koraci: [] });
  popuniStalneIkonice();
  naslovCasa.textContent = podaci.naslov || t("Uvod");
  osveziMobilTemu(lectures[0]);
  osveziMobilNavTraka(lectures[0], 0);
  const brojMobil = document.querySelector("#mobil-tema-broj");
  const naslovMobil = document.querySelector("#mobil-tema-naslov");
  const podMobil = document.querySelector("#mobil-tema-podnaslov");
  if (brojMobil) brojMobil.textContent = t("Uvod");
  if (naslovMobil) naslovMobil.textContent = podaci.naslov || t("Pre prve teme");
  if (podMobil) podMobil.textContent = t("Cilj, očekivanje, osnov i pregled tema");
  const brojNed = document.querySelector("#mobil-ned-broj");
  const naslovNed = document.querySelector("#mobil-ned-naslov");
  if (brojNed) brojNed.textContent = "—";
  if (naslovNed) naslovNed.textContent = t("Uvod");
  const glavaKor = document.querySelector("#mobil-kor-glava");
  if (glavaKor) glavaKor.textContent = "";
  document.querySelector("#definicija").hidden = true;
  ocistiBirac();
  casEl.replaceChildren();
  const omot = document.createElement("article");
  omot.className = "uvod";
  const cilj = document.createElement("p");
  cilj.textContent = podaci.cilj || "";
  omot.append(stavkaUvod(t("Cilj predmeta"), cilj));
  const ocekivanje = document.createElement("ul");
  for (const rec of podaci.ocekivanje || []) {
    const li = document.createElement("li");
    li.textContent = rec;
    ocekivanje.append(li);
  }
  omot.append(stavkaUvod(t("Šta se očekuje"), ocekivanje));
  const osnov = document.createElement("ul");
  osnov.className = "uvod-osnov";
  for (const izvor of podaci.osnov || []) {
    const li = document.createElement("li");
    const ime = document.createElement("strong");
    if (izvor.veza) {
      const veza = document.createElement("a");
      veza.href = izvor.veza;
      veza.target = "_blank";
      veza.rel = "noopener noreferrer";
      veza.textContent = izvor.naziv;
      ime.append(veza);
    } else ime.textContent = izvor.naziv;
    li.append(ime, document.createTextNode(` ${izvor.recenica || ""}`));
    osnov.append(li);
  }
  const osnovBlok = stavkaUvod(t("Na čemu je kurs zasnovan"), osnov);
  if (podaci.napomenaOsnova) {
    const napomena = document.createElement("p");
    napomena.className = "meta";
    napomena.textContent = podaci.napomenaOsnova;
    osnovBlok.append(napomena);
  }
  omot.append(osnovBlok);
  const pregled = document.createElement("ol");
  pregled.className = "uvod-teme";
  lectures.forEach((lekcija) => {
    const li = document.createElement("li");
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "uvod-tema";
    const ime = document.createElement("strong");
    ime.textContent = `${lekcija.n}. ${lekcija.title}`;
    const pod = document.createElement("span");
    pod.textContent = lekcija.podnaslov || lekcija.outcome || "";
    dugme.append(ime, pod);
    dugme.addEventListener("click", () => otvoriTemu(lekcija.n));
    li.append(dugme);
    pregled.append(li);
  });
  omot.append(stavkaUvod(t("Pregled tema"), pregled));
  const dalje = document.createElement("button");
  dalje.type = "button";
  dalje.className = "sledeci-korak uvod-dalje";
  dalje.textContent = t("Prva tema");
  dalje.addEventListener("click", () => otvoriTemu(1));
  omot.append(dalje);
  casEl.append(omot);
  diskusijaMesto.replaceChildren();
  for (const ime of ["koraci", "diskusija", "editor"]) {
    document.querySelector(`#sekcija-${ime}`).hidden = ime !== "koraci";
    const tab = document.querySelector(`#tab-${ime}`);
    tab.setAttribute("aria-selected", "false");
    tab.tabIndex = -1;
  }
  document.body.classList.remove("editor-pun");
  paintNav();
}

function renderLecture() {
  const provera = ucitajKurs(dokument);
  const greska = document.querySelector("#greska-kursa");
  if (!provera.ok) {
    greska.hidden = false;
    greska.textContent = provera.greska;
    nav.replaceChildren();
    ocistiBirac();
    return;
  }
  greska.hidden = true;
  document.body.classList.toggle("uvod-otvoren", uvod);
  osveziIzvoz();
  if (uvod) {
    zabeleziOtvoreno(0);
    nacrtajUvod();
    const ovaJeAdresa = izHasha;
    izHasha = false;
    if (!ovaJeAdresa) cekajFokus = false;
    uskladiAdresu();
    return;
  }
  const item = lecture();
  const i = Math.min(indeksKoraka(), item.steps.length - 1);
  const korak = item.steps[i];
  const sirovi = siroviKorak(cas, i);
  zabeleziOtvoreno(i);
  document.title = dokument.naslov;
  nacrtajZaglavlje();
  trakaCasa.osvezi({ uvod: false, teme: lectures, cas, i, koraci: item.steps });
  popuniStalneIkonice();
  naslovCasa.textContent = item.title;
  osveziMobilTemu(item);
  osveziMobilNavTraka(item, i);
  const profilOznaka = document.querySelector("#mobil-profil-oznaka");
  const profilIme = document.querySelector("#mobil-profil-ime");
  if (profilOznaka) profilOznaka.textContent = dokument.oznaka;
  if (profilIme) profilIme.textContent = dokument.ustanovaBok || dokument.ustanova || "";
  postaviDefiniciju(aktivnaDefinicija);
  casEl.replaceChildren();
  const birac = nacrtajBirac(item, i);
  const metaKoraka = document.createElement("div");
  metaKoraka.className = "meta-koraka";
  const nivo = document.createElement("span");
  nivo.className = "meta";
  if (korak.nivo) {
    const stub = ikonica("chart-column");
    if (stub) nivo.append(stub);
    nivo.append(document.createTextNode(t(korak.nivo)));
  }
  const minuta = document.createElement("span");
  minuta.className = "meta";
  const sat = ikonica("clock");
  if (sat) minuta.append(sat);
  minuta.append(document.createTextNode(`~ ${korak.minuta} min`));
  const sacuvajKorak = document.createElement("button");
  sacuvajKorak.type = "button";
  beleske.poveziDugmeKoraka(sacuvajKorak);
  metaKoraka.append(nivo, minuta, sacuvajKorak);
  const naslovPrikaz = document.createElement("h2");
  naslovPrikaz.append(fragmentTeksta(korak.naslov));
  const naslovKoraka = omotUredjivog(urediSadrzaj, kljucPolja(cas, i, "naslov"), naslovPrikaz, () =>
    napraviEditorKratkog(korak.naslov, { opis: t("naslov koraka") }, (vrednost) => {
      if (sirovi) sirovi.naslov = vrednost;
    })
  );
  const dijagrami = [];
  const imaFiguru = Boolean(korak.figura);
  biracMesto.replaceChildren(birac);
  postaviRasporedBiraca(birac);
  const izvorKoraka = sirovi || korak;
  const lista = blokoviKoraka(izvorKoraka, { prazne: urediSadrzaj.aktivan, figura: imaFiguru });
  const sekcije = nacrtajSekcije(sirovi, lista, dijagrami, { crtez: izvorKoraka.figura, brojKoraka: i + 1 });
  casEl.append(metaKoraka, naslovKoraka, ...sekcije);
  if (urediSadrzaj.aktivan && sirovi) casEl.append(meniDodajSekciju(lista));
  for (const [omot, izvor] of dijagrami) void nacrtajMermaid(omot, izvor);
  const skok = nacrtajSkokKoraka(item, i);
  if (skok) casEl.append(skok);
  diskusijaMesto.replaceChildren(nacrtajDiskusijuKoraka(item, i, korak, sirovi));
  osveziTrakuUredjivanja();
  prikaziDeo();
  paintNav();
  fitPanel();
  const ovaJeAdresa = izHasha;
  izHasha = false;
  if (stranicaSpremna && cekajFokus && ovaJeAdresa) vratiFokusBloka();
  else if (!ovaJeAdresa) cekajFokus = false;
  uskladiAdresu();
  if (animKoraka && usko()) {
    casEl.classList.remove("mobil-korak-unazad", "mobil-korak-napred");
    casEl.classList.add(animKoraka < 0 ? "mobil-korak-unazad" : "mobil-korak-napred");
    const sm = animKoraka;
    animKoraka = 0;
    window.setTimeout(() => {
      casEl.classList.remove(sm < 0 ? "mobil-korak-unazad" : "mobil-korak-napred");
    }, 260);
  }
  if (animTeme && usko() && mobilNavTraka) {
    mobilNavTraka.classList.remove("mobil-tema-unazad", "mobil-tema-napred");
    mobilNavTraka.classList.add(animTeme < 0 ? "mobil-tema-unazad" : "mobil-tema-napred");
    const sm = animTeme;
    animTeme = 0;
    window.setTimeout(() => {
      mobilNavTraka.classList.remove(sm < 0 ? "mobil-tema-unazad" : "mobil-tema-napred");
    }, 260);
  }
}

function natpisPolja(natpis, polje) {
  const omot = document.createElement("label");
  omot.className = "uredi-natpis";
  const ime = document.createElement("span");
  ime.className = "meta";
  ime.textContent = natpis;
  omot.append(ime, polje);
  return omot;
}


function nacrtajDiskusijuKoraka(item, i, korak, sirovi) {
  const omot = document.createElement("div");
  omot.className = "diskusija-korak";
  omot.setAttribute("aria-label", t("Pitalice koraka"));
  const naslov = document.createElement("h2");
  naslov.append(document.createTextNode(korak.naslov));
  if (!korak.prica && String(korak.tekst || "").trim()) {
    const kaGradivu = document.createElement("button");
    kaGradivu.type = "button";
    kaGradivu.className = "ka-gradivu";
    kaGradivu.setAttribute("aria-label", t("Otvori gradivo"));
    kaGradivu.title = t("Gradivo");
    const knjiga = ikonica("book-open");
    if (knjiga) kaGradivu.append(knjiga);
    kaGradivu.addEventListener("click", () => {
      otvoriDeo("koraci");
      const panel = document.querySelector("#sekcija-koraci");
      if (panel && !panel.hasAttribute("tabindex")) panel.tabIndex = -1;
      panel?.focus();
    });
    naslov.append(kaGradivu);
  }
  omot.append(naslov);
  const izvor = sirovi || korak;
  const lista = diskusijaKoraka(izvor);
  const dijagrami = [];
  const opcijeSekcije = {
    polje: "diskusija",
    vrste: VRSTE_DISKUSIJE,
    prefiks: "diskusija",
    uputa: false,
  };
  omot.append(...nacrtajSekcije(sirovi, lista, dijagrami, { ...opcijeSekcije, brojKoraka: i + 1 }));
  for (const [cvor, izvorDijagrama] of dijagrami) void nacrtajMermaid(cvor, izvorDijagrama);
  if (urediSadrzaj.aktivan && sirovi) omot.append(meniDodajSekciju(lista, opcijeSekcije));
  const pitanja = lista.filter((blok) => blok.vrsta === "pitanje" && blok.oblik === "izbor");
  if (pitanja.length) {
    const ponovi = document.createElement("button");
    ponovi.type = "button";
    ponovi.id = "ponovi-pitanje";
    ponovi.className = "ponovi-pitanje";
    ponovi.textContent = t("Ponovi pitanja");
    ponovi.addEventListener("click", () => {
      for (const pitanje of lista.filter((blok) => blok.vrsta === "pitanje")) {
        const kljuc = `${cas}:${i}:${pitanje.id}`;
        objasnjenjePoKoraku.delete(kljuc);
        objasnjenjePoKoraku.delete(`${kljuc}:dodatno`);
        izborKoraka.delete(kljuc);
      }
      renderLecture();
    });
    omot.append(ponovi);
    const izlazPodaci = prikaziIzlaz(i, item.steps.length, item.izlaz);
    if (izlazPodaci) {
      const izlaz = document.createElement("p");
      izlaz.className = "log izlaz";
      izlaz.textContent = izlazPodaci.tekst;
      omot.append(izlaz);
    }
  }
  const poslednji = i === item.steps.length - 1;
  if (poslednji && item.problem) {
    const razmak = document.createElement("hr");
    razmak.className = "diskusija-razmak";
    omot.append(razmak, nacrtajDiskusijuTeme(item));
  }
  const skok = nacrtajSkokKoraka(item, i);
  if (skok) omot.append(skok);
  return omot;
}


function zapamtiDiskusiju(dogadaj) {
  const kljuc = kljucDiskusije();
  diskusije.set(kljuc, potez(diskusije.get(kljuc), dogadaj));
  renderLecture();
}

function nacrtajDiskusijuTeme(item) {
  const model = prikazDiskusije(diskusije.get(kljucDiskusije()), item, rezervaPoCasu.get(cas) === true);
  const tema = sirovaTema(cas);
  const rezerva = rezervaPoCasu.get(cas) === true;
  const izvorOpcija = rezerva && tema?.rezerva ? tema.rezerva : tema;
  const blok = document.createElement("section");
  blok.className = "diskusija";
  blok.setAttribute("aria-label", t("Duga pitalica"));
  const naslov = document.createElement("h2");
  naslov.textContent = model.naslov === t("Diskusija") ? t("Diskusija cele teme") : model.naslov;
  const fazaEl = document.createElement("p");
  fazaEl.className = "log";
  fazaEl.textContent = t`Faza: ${model.faza}`;
  const problemPrikaz = document.createElement("p");
  problemPrikaz.textContent = model.problem;
  const problem = omotUredjivog(
    urediSadrzaj,
    kljucPolja(cas, -1, rezerva ? "rezerva-problem" : "diskusija-problem"),
    problemPrikaz,
    () => {
      if (!izvorOpcija) {
        return { telo: document.createElement("div"), opis: t("problem diskusije"), promenjeno: () => false, primeni() {} };
      }
      const editor = napraviEditorTeksta(
        izvorOpcija.problem ?? "",
        { redovi: 4, placeholder: t("Problem za diskusiju teme.") },
        { opis: t("problem diskusije") }
      );
      return veziTekst(editor, (vrednost) => {
        izvorOpcija.problem = vrednost;
      });
    }
  );
  const options = document.createElement("div");
  options.className = "options";
  options.dataset.kviz = "diskusija";
  for (const opt of model.opcije) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "option";
    button.dataset.key = opt.key;
    const znakOdgovora = ikonica(opt.znak);
    if (znakOdgovora) button.append(znakOdgovora);
    button.append(document.createTextNode(`${opt.key}. ${opt.text}`));
    if (opt.podvuceno) button.classList.add("podvuceno");
    if (opt.whyVidljiv) {
      button.classList.toggle("holds", opt.holds);
      const why = document.createElement("p");
      why.className = "why";
      why.textContent = opt.why;
      button.append(why);
    }
    button.addEventListener("click", () => {
      if (opt.mozeIzbor) zapamtiDiskusiju({ tip: "izbor", kljuc: opt.key });
    });
    options.append(button);
  }
  const opcijeOmot = omotUredjivog(
    urediSadrzaj,
    kljucPolja(cas, -1, rezerva ? "rezerva-opcije" : "diskusija-opcije"),
    options,
    () => {
      if (!izvorOpcija?.options) {
        return { telo: document.createElement("div"), opis: t("odgovore diskusije"), promenjeno: () => false, primeni() {} };
      }
      const editor = napraviEditorOpcija(izvorOpcija.options, { opis: t("odgovore diskusije") });
      return {
        ...editor,
        primeni() {
          editor.primeni(izvorOpcija.options);
        },
        ponisti() {
          editor.ponisti(izvorOpcija.options);
        },
      };
    }
  );
  const tisina = document.createElement("p");
  tisina.className = "log";
  tisina.hidden = !model.tisina;
  tisina.textContent = t("Sajt ćuti o tome šta drži. Parovi porede razloge uživo.");
  const tabla = document.createElement("textarea");
  tabla.className = "pretpostavke";
  tabla.rows = 3;
  tabla.hidden = !model.pretpostavka.vidljiva;
  tabla.placeholder = t("Pretpostavke koje su se čule");
  tabla.value = model.pretpostavka.tekst;
  tabla.setAttribute("aria-label", t("Pretpostavke"));
  tabla.addEventListener("input", () => {
    const kljuc = kljucDiskusije();
    diskusije.set(kljuc, potez(diskusije.get(kljuc), { tip: "pretpostavka", tekst: tabla.value }));
  });
  const zakljucak = document.createElement("textarea");
  zakljucak.rows = 2;
  zakljucak.hidden = !model.zakljucak.vidljiv;
  zakljucak.placeholder = t("Jedna zajednička rečenica");
  zakljucak.value = model.zakljucak.tekst;
  zakljucak.setAttribute("aria-label", t("Zaključak"));
  zakljucak.addEventListener("input", () => {
    const kljuc = kljucDiskusije();
    diskusije.set(kljuc, potez(diskusije.get(kljuc), { tip: "zakljucak", tekst: zakljucak.value }));
  });
  const radnje = document.createElement("div");
  radnje.className = "row";
  const dalje = document.createElement("button");
  dalje.type = "button";
  dalje.textContent = t("Dalje");
  dalje.disabled = !model.dalje;
  dalje.addEventListener("click", () => zapamtiDiskusiju({ tip: "dalje" }));
  radnje.append(dalje);
  if (model.mozeRezerva) {
    const otvoriRezervu = document.createElement("button");
    otvoriRezervu.type = "button";
    otvoriRezervu.id = "otvori-rezervu";
    otvoriRezervu.textContent = t("Otvori rezervu");
    otvoriRezervu.addEventListener("click", () => {
      rezervaPoCasu.set(cas, true);
      renderLecture();
    });
    radnje.append(otvoriRezervu);
  }
  blok.append(naslov, fazaEl, problem, opcijeOmot, tisina, tabla, zakljucak, radnje);
  return blok;
}

function kontekstVerzije() {
  return {
    koraci: kursKoraci(),
    indeks: indeksUKursu(),
    tema: cas,
    usko: usko(),
    zadrziStranu: !usko() && (stranaRucno || jeTemaLekcije(primerId)),
  };
}

function uskladiSesijuSaStranom(strana) {
  if (sesija.strana === strana) return;
  if (strana === "server" && !serverTabVidljiv(cas)) return;
  const rezultat = primeni(sesija, { tip: "strana", strana }, kontekstVerzije());
  sesija = rezultat.sesija;
}

function fitPanel() {
  const local = cas < 5;
  sobaMasina.hidden = local;
  procitaj.hidden = cas < 5;
  polling.hidden = cas < 10;
  svezina.hidden = cas < 10;
  prag.hidden = cas < 10;
  stanjeCitanja.hidden = cas < 6;
  istorija.hidden = cas < 9;
  kabl.hidden = cas < 6;
  sesije.hidden = cas < 11;
  starost.hidden = cas < 10;
  if (stranaRucno && !usko() && serverTabVidljiv(cas)) uskladiSesijuSaStranom(stranaModa);
  osveziSpisakTema();
  osveziDugmePrimera();
  const kljucKoraka = `${cas}:${indeksKoraka()}`;
  const izbor = izborFajla(trenutniKorak()) || "";
  const promenaKoraka = kljucKoraka !== poslednjiFokusKoraka;
  if (promenaKoraka) poslednjiFokusKoraka = kljucKoraka;
  const naTemi = jeTemaLekcije(primerId);
  const diskPrimer = primerAktivan() && !naTemi;
  const lekcija = izbor.startsWith("client/lekcije/");
  if (promenaKoraka && !diskPrimer) {
    const tema = temaZaFajl(temeLekcijaSpisak, izbor);
    if (tema) otvoriPrimerTeme(tema, izbor.slice("client/".length), { korak: true });
    else if (naTemi) {
      vratiKontrolnuSobu();
      primeniDogadaj({ tip: "fokus", putanja: izbor, kljuc: kljucKoraka });
    } else primeniDogadaj({ tip: "fokus", putanja: izbor, kljuc: kljucKoraka });
  } else if (diskPrimer || !lekcija || naTemi) {
    primeniDogadaj({ tip: "fokus", putanja: izbor, kljuc: kljucKoraka });
  }
  if (fajlIzAdrese && deo === "editor") {
    const trazeni = fajlIzAdrese;
    fajlIzAdrese = "";
    primeniFajlIzAdrese(trazeni);
  }
  if (cas < 10) zaustaviPeriodicno();
  if (cas >= 5 && !dovod && !bezServera) connectDovod();
  uskladiKutiju();
}

function zaustaviPeriodicno() {
  clearInterval(pollId);
  pollId = 0;
  polling.setAttribute("aria-pressed", "false");
}

function uskladiZastavicu(ime, put, ukljucen) {
  if (poslato[ime] === ukljucen) return Promise.resolve();
  poslato[ime] = ukljucen;
  if (samoCitanje) return Promise.resolve();
  return fetch(put, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ukljucen }),
  });
}

function uskladiKutiju() {
  return Promise.all([
    uskladiZastavicu("takt", "/api/takt", cas >= 6),
    uskladiZastavicu("uloge", "/api/uloge", cas >= 11),
    uskladiZastavicu("baza", "/api/baza", cas >= 9),
  ]).then(() => {
    if (cas >= 9) return osveziIstoriju();
    return undefined;
  });
}

function nacrtajIstoriju(komande) {
  istorija.replaceChildren();
  for (const komanda of komande || []) {
    const stavka = document.createElement("li");
    stavka.textContent = komanda;
    istorija.append(stavka);
  }
}

async function osveziIstoriju() {
  if (cas < 9 || bezServera) return;
  const response = await fetch("/api/soba");
  const data = await response.json().catch(() => null);
  if (!data || !data.istorija) return;
  nacrtajIstoriju(data.istorija);
}

function kursKoraci() {
  return lectures.flatMap((item) => item.steps);
}

function indeksUKursu() {
  let n = 0;
  for (const item of lectures) {
    if (item.n === cas) return n + indeksKoraka();
    n += item.steps.length;
  }
  return n;
}

function primerAktivan() {
  return primerId !== PODRAZUMEVANI_PRIMER && Boolean(stanjePrimera);
}

function aktivnaVerzija() {
  return primerAktivan() ? stanjePrimera.verzija : sesija.verzija;
}

function otvorenUStablu() {
  return primerAktivan() ? stanjePrimera.otvoreno : sesija.otvoreno[sesija.strana];
}

function putStabla(put) {
  if (jeTemaLekcije(primerId) && put.startsWith("lekcije/")) return prikazLekcije(put, stranaLekcije(primerId));
  return put;
}

function paintTree(paths, otvoren) {
  const root = { dirs: new Map(), files: [] };
  for (const put of paths) {
    const parts = putStabla(put).split("/");
    let node = root;
    for (let i = 0; i < parts.length - 1; i += 1) {
      if (!node.dirs.has(parts[i])) node.dirs.set(parts[i], { dirs: new Map(), files: [] });
      node = node.dirs.get(parts[i]);
    }
    node.files.push({ name: parts[parts.length - 1], put });
  }
  tree.replaceChildren(renderNode(root, otvoren));
}

function renderNode(node, otvoren) {
  const ul = document.createElement("ul");
  for (const [name, child] of node.dirs) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.className = "dir";
    const fascikla = ikonica("folder");
    if (fascikla) span.append(fascikla);
    span.append(document.createTextNode(`${name}/`));
    li.append(span, renderNode(child, otvoren));
    ul.append(li);
  }
  for (const file of node.files) {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    const list = ikonica("file-text");
    if (list) button.append(list);
    button.append(document.createTextNode(file.name));
    button.dataset.put = file.put;
    button.setAttribute("aria-current", file.put === otvoren ? "true" : "false");
    button.addEventListener("click", () => {
      cekajFokus = false;
      fokusIzAdrese = null;
      primeniDogadaj({ tip: "otvori", put: file.put });
      uskladiAdresu();
    });
    li.append(button);
    ul.append(li);
  }
  return ul;
}

function markOpen(put) {
  for (const button of tree.querySelectorAll("button")) {
    button.setAttribute("aria-current", button.dataset.put === put ? "true" : "false");
  }
}

function osveziStrane() {
  const strane = document.querySelector("#strane");
  const vidljive = !primerAktivan() || jeTemaLekcije(primerId);
  if (strane) strane.hidden = !vidljive;
  tabFront.hidden = !vidljive;
  tabBack.hidden = !vidljive || !serverTabVidljiv(cas);
}

function oznaciStranu() {
  const strana = jeTemaLekcije(primerId) && stanjePrimera?.strana ? stanjePrimera.strana : sesija.strana;
  tabFront.setAttribute("aria-selected", String(strana === "client"));
  tabBack.setAttribute("aria-selected", String(strana === "server"));
}

function prazanPrikaz() {
  return {
    osvezi: true,
    zivo: false,
    prikaz: {
      editor: { putanja: "", tekst: "", samoCitaj: true, linije: [], prazno: true },
      fajlovi: [],
      klijent: {},
      server: {},
    },
  };
}

function osveziSegment() {
  const radnaNaEkranu = aktivnaVerzija() === "radna";
  document.querySelector("#moj-kod").setAttribute("aria-pressed", String(radnaNaEkranu));
  document.querySelector("#lekcija").setAttribute("aria-pressed", String(!radnaNaEkranu));
}

function osveziAdresu() {
  const el = document.querySelector("#pregled-adresa");
  if (!el) return;
  if (primerAktivan()) {
    const put = stanjePrimera.otvoreno;
    if (jeTemaLekcije(primerId)) {
      el.textContent = put ? adresaPregleda(location.origin, natpisPutanje(put)) : "";
      return;
    }
    el.textContent = put ? adresaPregleda(location.origin, `primeri/${stanjePrimera.id}/${put}`) : "";
    return;
  }
  const put = sesija.otvoreno[sesija.strana];
  if (!put) return;
  el.textContent = adresaPregleda(location.origin, `${sesija.strana}/${put}`);
}

function ocistiKonzolu() {
  if (!konzolaZapisi) return;
  konzolaZapisi.replaceChildren();
  if (konzolaPrazno) konzolaPrazno.hidden = false;
}

function dodajZapisKonzole(zapis) {
  if (!konzolaZapisi) return;
  if (konzolaPrazno) konzolaPrazno.hidden = true;
  const li = document.createElement("li");
  li.className = `nivo-${zapis.nivo}`;
  const nivo = document.createElement("span");
  nivo.className = "nivo";
  nivo.textContent = `${zapis.nivo} `;
  const tekst = document.createElement("span");
  tekst.className = "tekst";
  tekst.textContent = zapis.tekst;
  li.append(nivo, tekst);
  konzolaZapisi.append(li);
  while (konzolaZapisi.children.length > KONZOLA_REDOVA) konzolaZapisi.firstElementChild.remove();
  if (konzolaTelo) konzolaTelo.scrollTop = konzolaTelo.scrollHeight;
}

function tekstUPrimeru(put) {
  return tekstPrikaza({
    putanja: kljucRadne(stanjePrimera.id, put),
    original: stanjePrimera.verzije?.[put] || "",
    radne: sesija.radne,
    verzija: stanjePrimera.verzija,
    binarni: false,
  }).tekst;
}

function mapaPregleda(klijent) {
  if (!primerAktivan()) return klijent;
  let mapa = klijent;
  if (!mapa["index.html"] && stanjePrimera.verzije?.["index.html"]) {
    mapa = { ...mapa, "index.html": tekstUPrimeru("index.html") };
    if (stanjePrimera.verzije["css/soba.css"] && !mapa["css/soba.css"]) {
      mapa = { ...mapa, "css/soba.css": tekstUPrimeru("css/soba.css") };
    }
  }
  if (mapa["index.html"]) return mapa;
  const html = stanjePrimera.putanje.find((put) => put.endsWith(".html") && !put.includes("/"));
  if (!html || !mapa[html]) return mapa;
  return { ...mapa, "index.html": mapa[html] };
}

function sklopiIframe(klijent) {
  if (!pregledStrana) return;
  const generacija = ++konzolaGeneracija;
  ocistiKonzolu();
  for (const url of bloboviPregleda) URL.revokeObjectURL(url);
  bloboviPregleda = [];
  const dokument = sklopiDokument(klijent, (tekst, tip, kljuc) => {
    const telo = tip === "text/javascript" && kljuc ? `${tekst}\n//# sourceURL=${kljuc}\n` : tekst;
    const url = URL.createObjectURL(new Blob([telo], { type: `${tip};charset=utf-8` }));
    bloboviPregleda.push(url);
    return url;
  });
  pregledStrana.srcdoc = dokument ? ubaciMostKonzole(dokument, generacija) : "";
  const trajanje = trajanjeLopatica(klijent["client/css/soba.css"] || "");
  if (trajanje && blades) blades.style.animationDuration = trajanje;
}

async function upisiServere(tela) {
  if (samoCitanje) return;
  const token = ++upisRedni;
  for (const [putanja, izvor] of Object.entries(tela)) {
    let odgovor;
    try {
      odgovor = await fetch("/api/fajl", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ strana: "server", put: putanja.slice("server/".length), izvor }),
      });
    } catch {
      return;
    }
    if (token !== upisRedni) return;
    if (!odgovor.ok && `${sesija.strana}/${sesija.otvoreno[sesija.strana]}` === putanja) {
      const telo = await odgovor.json().catch(() => ({}));
      editorErr.textContent = prevediGresku(telo.greska || PORUKA);
    }
  }
}

const NAPOMENA_TELEFON = t("Na telefonu se ovaj fajl samo čita. Server radi na računaru.");
const NAPOMENA_START = t("Izmene ostaju u editoru. Proces ovaj fajl čita samo kad krene.");

function serverNaTelefonu(putanja) {
  return usko() && Boolean(putanja) && putanja.startsWith("server/");
}

function osveziNapomenu(putanja) {
  if (!editorNapomena) return;
  const server = Boolean(putanja) && putanja.startsWith("server/");
  const telefon = serverNaTelefonu(putanja);
  const start = server && !modulPoZahtevu(putanja);
  const prikaz = telefon || start;
  editorNapomena.hidden = !prikaz;
  editorNapomena.textContent = telefon ? NAPOMENA_TELEFON : prikaz ? NAPOMENA_START : "";
}

function zakljucajServerNaTelefonu(putanja) {
  const zakljucan = serverNaTelefonu(putanja);
  const resetuj = document.querySelector("#resetuj");
  const sacuvaj = document.querySelector("#sacuvaj-radnu");
  if (resetuj) resetuj.disabled = zakljucan;
  if (sacuvaj) sacuvaj.disabled = zakljucan;
}

function pokaziEditor() {
  if (!usko() || deo !== "editor") return;
  document.querySelector("#editor-wrap")?.scrollIntoView({ block: "start" });
}

function postaviEditor(editor) {
  prikazaniTekst = editor.tekst;
  if (!pogled) pogled = napraviPogled(editorDom);
  postaviPogled(pogled, {
    tekst: editor.tekst,
    samoCitaj: editor.samoCitaj,
    linije: editor.linije,
    put: editor.putanja,
    onPromena,
  });
}

function nacrtajPrikaz(rezultat, sacuvano, dogadaj) {
  osveziStrane();
  oznaciStranu();
  const editor = rezultat.prikaz.editor;
  if (editor.prazno) {
    paintTree([], "");
    putanja.textContent = "";
    osveziNapomenu("");
    zakljucajServerNaTelefonu("");
    if (pogled) postaviPogled(pogled, { tekst: "", samoCitaj: true, linije: [], put: "", onPromena() {} });
    const adresa = document.querySelector("#pregled-adresa");
    if (adresa) adresa.textContent = "";
    return;
  }
  paintTree(rezultat.prikaz.fajlovi, otvorenUStablu());
  putanja.textContent = natpisPutanje(editor.putanja);
  osveziNapomenu(editor.putanja);
  zakljucajServerNaTelefonu(editor.putanja);
  markOpen(otvorenUStablu());
  osveziAdresu();
  osveziSegment();
  if (dogadaj.tip === "unos") prikazaniTekst = dogadaj.tekst;
  else if (rezultat.osvezi || !pogled) postaviEditor(editor);
  if (!rezultat.zivo) {
    if (!sacuvano) editorErr.textContent = t("Pregledač nije sačuvao radnu verziju.");
    return;
  }
  sklopiIframe(mapaPregleda(rezultat.prikaz.klijent));
  if (!primerAktivan()) upisiServere(rezultat.prikaz.server);
  editorErr.textContent = "";
  if (!sacuvano) editorErr.textContent = t("Pregledač nije sačuvao radnu verziju.");
  if (dogadaj.tip === "otvori" || (dogadaj.tip === "strana" && sesija.strana === "server")) pokaziEditor();
}

function uskladiSobu() {
  if (sobaMasina) sobaMasina.hidden = primerAktivan() || cas < 5;
}

function primeniDogadaj(dogadaj) {
  uskladiSobu();
  if (primerAktivan() && dogadaj.tip !== "fokus") {
    if (jeTemaLekcije(primerId) && stanjePrimera.strana && !listaStraneTeme(stanjePrimera, stanjePrimera.strana).length) {
      nacrtajPrikaz(prazanPrikaz(), true, dogadaj);
      return;
    }
    const pre = sesija;
    const strana = stanjePrimera.strana;
    const poStrani = stanjePrimera.poStrani || null;
    const otvorenoPoStrani = { ...(stanjePrimera.otvorenoPoStrani || {}) };
    const ulaz = poStrani ? { ...stanjePrimera, putanje: (poStrani[strana] || []).slice() } : stanjePrimera;
    const rezultat = primeniPrimer(ulaz, pre.radne, dogadaj);
    if (jeTemaLekcije(stanjePrimera.id)) {
      if (strana) otvorenoPoStrani[strana] = rezultat.stanje.otvoreno;
      stanjePrimera = { ...rezultat.stanje, strana, otvorenoPoStrani, poStrani };
    } else stanjePrimera = rezultat.stanje;
    sacuvaniPrimeri.set(stanjePrimera.id, stanjePrimera);
    let sacuvano = true;
    if (rezultat.upis) {
      const upis = upisiRadnu(localStorage, pre.radne, rezultat.upis.putanja, rezultat.upis.tekst);
      sesija = { ...sesija, radne: upis.mapa };
      sacuvano = upis.sacuvano;
    }
    nacrtajPrikaz(rezultat, sacuvano, dogadaj);
    return;
  }
  const pre = sesija;
  const rezultat = primeni(sesija, dogadaj, kontekstVerzije());
  sesija = rezultat.sesija;
  if (!stranaRucno && !usko() && !jeTemaLekcije(primerId)) stranaModa = sesija.strana;
  let sacuvano = true;
  if (rezultat.upis) {
    const upis = upisiRadnu(localStorage, pre.radne, rezultat.upis.putanja, rezultat.upis.tekst);
    sesija = { ...sesija, radne: upis.mapa };
    sacuvano = upis.sacuvano;
  }
  if (primerAktivan()) {
    if (rezultat.zivo) upisiServere(rezultat.prikaz.server);
    return;
  }
  nacrtajPrikaz(rezultat, sacuvano, dogadaj);
}

function osveziSpisakTema() {
  temeLekcijaSpisak = temeLekcija(lectures);
  const kontrolna = spisakPrimera.find((primer) => primer.id === PODRAZUMEVANI_PRIMER) || {
    id: PODRAZUMEVANI_PRIMER,
    naslov: t("Kontrolna soba"),
  };
  const ostali = spisakPrimera.filter((primer) => primer.id !== PODRAZUMEVANI_PRIMER && !jeTemaLekcije(primer.id));
  spisakPrimera = [{ ...kontrolna, naslov: t(kontrolna.naslov) }, ...temeLekcijaSpisak, ...ostali.map(primer => ({ ...primer, naslov: t(primer.naslov) }))];
}

function naslovPrimera(id) {
  return spisakPrimera.find((primer) => primer.id === id)?.naslov || t("Kontrolna soba");
}

function natpisPutanje(put) {
  if (!put) return "";
  if (!jeTemaLekcije(primerId)) return put;
  if (put.startsWith("lekcije/")) return `${stranaLekcije(primerId)}/${prikazLekcije(put, stranaLekcije(primerId))}`;
  if (put.startsWith("client/") || put.startsWith("server/")) return put;
  return `${stanjePrimera?.strana || "client"}/${put}`;
}

function vratiKontrolnuSobu() {
  if (stanjePrimera) sacuvaniPrimeri.set(stanjePrimera.id, stanjePrimera);
  primerId = PODRAZUMEVANI_PRIMER;
  stanjePrimera = null;
  osveziDugmePrimera();
}

function stranaZaTemu(tema, opcije = {}) {
  const prirodna = stranaLekcije(tema.id);
  const tab = serverTabVidljiv(cas);
  let strana;
  if (opcije.strana === "client" || opcije.strana === "server") strana = opcije.strana;
  else if (stranaRucno && tab) strana = stranaModa;
  else if (!stranaRucno && tab && stranaModa !== prirodna) strana = prirodna;
  else strana = tab ? stranaModa : "client";
  if (strana === "server" && !tab) strana = "client";
  if (!stranaRucno && tab && strana !== stranaModa) stranaModa = strana;
  if (opcije.zapamti && (strana === "client" || tab)) {
    stranaModa = strana;
    stranaRucno = Boolean(opcije.zakljucaj);
  }
  return strana;
}

function sobaKoraka() {
  const stablo = stabloDo(kursKoraci(), indeksUKursu());
  const fajlovi = fajloviStrane(stablo, "client").filter((put) => !put.startsWith("lekcije/"));
  const verzije = {};
  for (const put of fajlovi) verzije[put] = stablo.verzije[`client/${put}`] || "";
  return { fajlovi, verzije };
}

function listaStraneTeme(stanje, strana) {
  if (stanje?.poStrani) return stanje.poStrani[strana] || [];
  if (!stanje || strana !== stranaLekcije(stanje.id)) return [];
  return stanje.putanje || [];
}

function otvoriPrimerTeme(tema, relativan, opcije = {}) {
  if (stanjePrimera && stanjePrimera.id !== tema.id) sacuvaniPrimeri.set(stanjePrimera.id, stanjePrimera);
  const isti = stanjePrimera?.id === tema.id ? stanjePrimera : sacuvaniPrimeri.get(tema.id);
  const prirodna = stranaLekcije(tema.id);
  const korak = opcije.korak && tema.fajlovi.includes(relativan) ? fajloviKorakaLekcije(tema, relativan, sobaKoraka()) : null;
  const poStrani = korak?.poStrani || null;
  const verzije = korak?.verzije || tema.verzije;
  const otvorenoPoStrani = { client: "", server: "", ...(korak ? {} : isti?.otvorenoPoStrani || {}) };
  if ((poStrani ? [...poStrani.client, ...poStrani.server] : tema.fajlovi).includes(relativan)) otvorenoPoStrani[prirodna] = relativan;
  const strana = stranaZaTemu(tema, opcije);
  if (!usko()) uskladiSesijuSaStranom(stranaModa);
  const lista = poStrani ? poStrani[strana] || [] : strana === prirodna ? tema.fajlovi : [];
  const otvoreno = lista.includes(otvorenoPoStrani[strana]) ? otvorenoPoStrani[strana] : lista.length ? pocetniFajl(lista) : "";
  primerId = tema.id;
  stanjePrimera = {
    id: tema.id,
    otvoreno,
    verzija: isti?.verzija || "radna",
    putanje: (poStrani ? lista : tema.fajlovi).slice(),
    verzije,
    kljuc: "",
    strana,
    otvorenoPoStrani,
    poStrani,
  };
  osveziDugmePrimera();
  editorErr.textContent = "";
  if (!otvoreno) {
    sacuvaniPrimeri.set(tema.id, stanjePrimera);
    nacrtajPrikaz(prazanPrikaz(), true, { tip: "otvori" });
    return;
  }
  const dogadaj = stanjePrimera.verzija === "ugradjena" ? { tip: "ugradjena" } : { tip: "otvori", put: otvoreno };
  const rezultat = primeniPrimer(stanjePrimera, sesija.radne, dogadaj);
  stanjePrimera = {
    ...rezultat.stanje,
    strana,
    poStrani,
    otvorenoPoStrani: { ...otvorenoPoStrani, [strana]: rezultat.stanje.otvoreno },
  };
  sacuvaniPrimeri.set(tema.id, stanjePrimera);
  nacrtajPrikaz(rezultat, true, dogadaj);
}

function prikaziStranuTeme(strana) {
  const prirodna = stranaLekcije(stanjePrimera.id);
  const poStrani = stanjePrimera.poStrani || null;
  const otvorenoPoStrani = {
    ...(stanjePrimera.otvorenoPoStrani || {}),
  };
  if (stanjePrimera.strana && stanjePrimera.otvoreno) otvorenoPoStrani[stanjePrimera.strana] = stanjePrimera.otvoreno;
  const lista = poStrani ? poStrani[strana] || [] : strana === prirodna ? stanjePrimera.putanje : [];
  const otvoreno = lista.includes(otvorenoPoStrani[strana]) ? otvorenoPoStrani[strana] : lista.length ? pocetniFajl(lista) : "";
  stanjePrimera = {
    ...stanjePrimera,
    strana,
    otvoreno,
    otvorenoPoStrani,
    putanje: poStrani ? lista.slice() : stanjePrimera.putanje,
  };
  sacuvaniPrimeri.set(stanjePrimera.id, stanjePrimera);
  if (!otvoreno) {
    nacrtajPrikaz(prazanPrikaz(), true, { tip: "strana" });
    return;
  }
  const rezultat = primeniPrimer(stanjePrimera, sesija.radne, { tip: "otvori", put: otvoreno });
  stanjePrimera = {
    ...rezultat.stanje,
    strana,
    poStrani,
    otvorenoPoStrani: { ...otvorenoPoStrani, [strana]: rezultat.stanje.otvoreno },
  };
  sacuvaniPrimeri.set(stanjePrimera.id, stanjePrimera);
  nacrtajPrikaz(rezultat, true, { tip: "otvori" });
}

function osveziDugmePrimera() {
  const dugme = document.querySelector("#primer");
  if (!dugme) return;
  dugme.replaceChildren();
  const znak = ikonica("menu");
  if (znak) dugme.append(znak);
  const tekst = document.createElement("span");
  tekst.textContent = naslovPrimera(primerId);
  dugme.append(tekst);
  const dole = ikonica("chevron-down");
  if (dole) dugme.append(dole);
  dugme.setAttribute("aria-label", t`Primer: ${naslovPrimera(primerId)}`);
}

function nacrtajMeniPrimera() {
  const meni = document.querySelector("#primer-meni");
  meni.replaceChildren();
  for (const primer of spisakPrimera) {
    const li = document.createElement("li");
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.setAttribute("role", "option");
    dugme.textContent = t(primer.naslov);
    if (primer.id === primerId) dugme.setAttribute("aria-selected", "true");
    dugme.addEventListener("click", () => {
      izaberiPrimer(primer.id);
    });
    li.append(dugme);
    meni.append(li);
  }
}

async function ucitajSpisakPrimera() {
  if (bezServera) return;
  try {
    const odgovor = await fetch("/api/primeri");
    if (!odgovor.ok) return;
    const telo = await odgovor.json();
    if (Array.isArray(telo.primeri) && telo.primeri.length) {
      const kontrolna = telo.primeri.find((primer) => primer.id === PODRAZUMEVANI_PRIMER) || {
        id: PODRAZUMEVANI_PRIMER,
        naslov: t("Kontrolna soba"),
      };
      const ostali = telo.primeri.filter((primer) => primer.id !== PODRAZUMEVANI_PRIMER && !jeTemaLekcije(primer.id));
      spisakPrimera = [{ ...kontrolna, naslov: t(kontrolna.naslov) }, ...temeLekcijaSpisak, ...ostali.map(primer => ({ ...primer, naslov: t(primer.naslov) }))];
    }
  } catch {
    /* meni ostaje na poslednjem spisku, podrazumevano samo kontrolna soba */
  }
}

async function izaberiPrimer(id) {
  const meni = document.querySelector("#primer-meni");
  const dugme = document.querySelector("#primer");
  meni.hidden = true;
  dugme.setAttribute("aria-expanded", "false");
  if (id === PODRAZUMEVANI_PRIMER) {
    vratiKontrolnuSobu();
    primeniDogadaj({ tip: sesija.verzija === "ugradjena" ? "ugradjena" : "radna" });
    uskladiAdresu();
    return;
  }
  const tema = temeLekcijaSpisak.find((stavka) => stavka.id === id);
  if (tema) {
    const izbor = izborFajla(trenutniKorak()) || "";
    const rel = izbor.startsWith("client/") ? izbor.slice("client/".length) : "";
    otvoriPrimerTeme(tema, tema.fajlovi.includes(rel) ? rel : "", { strana: stranaLekcije(tema.id), zapamti: true });
    uskladiAdresu();
    return;
  }
  const token = ++primerZahtev;
  let telo;
  try {
    const odgovor = await fetch(`/api/primeri/fajlovi?id=${encodeURIComponent(id)}`);
    telo = await odgovor.json().catch(() => null);
    if (!odgovor.ok || !telo || !Array.isArray(telo.fajlovi)) throw new Error("nema");
  } catch {
    if (token === primerZahtev) editorErr.textContent = t("Primer nije učitan.");
    return;
  }
  if (token !== primerZahtev) return;
  if (stanjePrimera) sacuvaniPrimeri.set(stanjePrimera.id, stanjePrimera);
  const pre = sacuvaniPrimeri.get(id);
  primerId = id;
  stanjePrimera = {
    id,
    otvoreno: pre?.otvoreno && telo.fajlovi.includes(pre.otvoreno) ? pre.otvoreno : pocetniFajl(telo.fajlovi),
    verzija: pre?.verzija || "radna",
    putanje: telo.fajlovi,
    verzije: telo.verzije || {},
    kljuc: "",
  };
  osveziDugmePrimera();
  editorErr.textContent = "";
  const rezultat = primeniPrimer(stanjePrimera, sesija.radne, { tip: stanjePrimera.verzija });
  stanjePrimera = rezultat.stanje;
  sacuvaniPrimeri.set(id, stanjePrimera);
  nacrtajPrikaz(rezultat, true, { tip: stanjePrimera.verzija });
  uskladiAdresu();
}

async function preklopiMeniPrimera() {
  const meni = document.querySelector("#primer-meni");
  const dugme = document.querySelector("#primer");
  if (!meni.hidden) {
    meni.hidden = true;
    dugme.setAttribute("aria-expanded", "false");
    meniPrimera += 1;
    return;
  }
  const token = ++meniPrimera;
  await ucitajSpisakPrimera();
  if (token !== meniPrimera) return;
  nacrtajMeniPrimera();
  meni.hidden = false;
  dugme.setAttribute("aria-expanded", "true");
  const izabran = meni.querySelector("[aria-selected='true']") || meni.querySelector("button");
  izabran?.focus();
}

function poveziPrimer() {
  const dugme = document.querySelector("#primer");
  const meni = document.querySelector("#primer-meni");
  dugme.addEventListener("click", () => {
    preklopiMeniPrimera();
  });
  meni.addEventListener("keydown", (dogadjaj) => {
    const stavke = [...meni.querySelectorAll("button")];
    const trenutni = stavke.indexOf(document.activeElement);
    if (dogadjaj.key === "ArrowDown") {
      dogadjaj.preventDefault();
      stavke[Math.min(stavke.length - 1, Math.max(0, trenutni) + 1)]?.focus();
    } else if (dogadjaj.key === "ArrowUp") {
      dogadjaj.preventDefault();
      stavke[Math.max(0, trenutni - 1)]?.focus();
    } else if (dogadjaj.key === "Escape") {
      meni.hidden = true;
      dugme.setAttribute("aria-expanded", "false");
      dugme.focus();
    }
  });
  document.addEventListener("click", (dogadjaj) => {
    if (dugme.parentElement.contains(dogadjaj.target)) return;
    meni.hidden = true;
    dugme.setAttribute("aria-expanded", "false");
  });
}

function onPromena(tekst) {
  primeniDogadaj({ tip: "unos", tekst });
}

function ucitajLekciju() {
  primeniDogadaj({ tip: "ucitaj" });
}

function sacuvajRadnu() {
  primeniDogadaj({ tip: "sacuvaj", tekst: prikazaniTekst });
}

function resetujRadnu() {
  primeniDogadaj({ tip: "reset" });
}

function osveziPregled() {
  primeniDogadaj({ tip: "zivo" });
}

function connectDovod() {
  dovod = new EventSource("/dovod");
  dovod.onmessage = (event) => {
    const data = JSON.parse(event.data);
    displejMasine.crtaj(data.temperatura);
    blades.classList.toggle("spin", data.ukljucen && data.prikljucen);
    kabl.dataset.prikljucen = String(data.prikljucen);
    kabl.textContent = data.prikljucen ? t("Kabl je u kutiji") : t("Kabl je izvučen");
  };
}

async function readRoom() {
  const path = cas >= 10 ? "/api/soba?svezina=1" : "/api/soba";
  const provera = svezina.getAttribute("aria-pressed") === "true";
  if (cas >= 6) stanjeCitanja.textContent = t("čekanje");
  try {
    const response = await fetch(path);
    const data = response.ok ? await response.json() : null;
    if (response.ok && !prihvatiOcitavanje(provera, poslednjiTrenutak, data && data.trenutak)) {
      if (cas >= 6) stanjeCitanja.textContent = t("podatak");
      return;
    }
    if (!response.ok) {
      if (cas >= 6) stanjeCitanja.textContent = t("greška");
      kutijaMsg.textContent = `HTTP ${response.status}`;
      return;
    }
    if (data.trenutak) {
      poslednjiTrenutak = data.trenutak;
      starost.textContent = data.trenutak;
    }
    if (cas >= 6) stanjeCitanja.textContent = t("podatak");
    if (cas >= 9) nacrtajIstoriju(data.istorija);
    kutijaMsg.textContent = "HTTP 200";
  } catch {
    if (cas >= 6) stanjeCitanja.textContent = t("greška");
    kutijaMsg.textContent = t("nema statusa");
  }
}

procitaj.addEventListener("click", readRoom);
svezina.addEventListener("click", () => {
  const on = svezina.getAttribute("aria-pressed") !== "true";
  svezina.setAttribute("aria-pressed", String(on));
});

polling.addEventListener("click", () => {
  const on = polling.getAttribute("aria-pressed") !== "true";
  polling.setAttribute("aria-pressed", String(on));
  clearInterval(pollId);
  if (on) {
    readRoom();
    pollId = setInterval(readRoom, 4000);
  }
});

kabl.addEventListener("click", async () => {
  const prikljucen = kabl.dataset.prikljucen === "false";
  await fetch("/api/prikljucen", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prikljucen }),
  });
});

async function chooseSession(koja) {
  const response = await fetch("/api/sesija", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ koja }),
  });
  kutijaMsg.textContent = response.ok || response.status === 204 ? t`sesija: ${t(koja)}` : `HTTP ${response.status}`;
}

document.querySelector("#ses-pos").addEventListener("click", () => chooseSession("posmatrac"));
document.querySelector("#ses-ope").addEventListener("click", () => chooseSession("operater"));
document.querySelector("#ses-ne").addEventListener("click", () => chooseSession(""));

if (samoCitanje) {
  // Javni sajt ne menja stanje kutije. Bez servera nema ni šta da se pročita.
  const sesije = ["#ses-pos", "#ses-ope", "#ses-ne"].map((id) => document.querySelector(id));
  for (const dugme of [kabl, ...sesije, ...(bezServera ? [procitaj, svezina, polling] : [])]) dugme.disabled = true;
  kutijaMsg.textContent = bezServera
    ? t("Soba uživo radi samo uz lokalni server: npm start.")
    : t("Javni sajt je samo za čitanje.");
}

function izaberiKarticu(strana) {
  if (strana === "server" && !serverTabVidljiv(cas)) return;
  stranaRucno = true;
  stranaModa = strana;
  cekajFokus = false;
  fokusIzAdrese = null;
  if (jeTemaLekcije(primerId) && stanjePrimera) {
    uskladiSesijuSaStranom(strana);
    prikaziStranuTeme(strana);
    uskladiAdresu();
    return;
  }
  if (sesija.strana === strana) return;
  primeniDogadaj({ tip: "strana", strana });
  uskladiAdresu();
}

tabFront.addEventListener("click", () => izaberiKarticu("client"));
tabBack.addEventListener("click", () => izaberiKarticu("server"));

const dugmeStabla = document.querySelector("#sklopi-stablo");

function postaviStablo(sklopljeno) {
  document.querySelector("#file-layout").classList.toggle("sklopljeno", sklopljeno);
  const natpis = sklopljeno ? t("Rasklopi stablo fajlova") : t("Sklopi stablo fajlova");
  dugmeStabla.setAttribute("aria-expanded", String(!sklopljeno));
  dugmeStabla.setAttribute("aria-label", natpis);
  dugmeStabla.title = natpis;
}

postaviStablo(lokalno.stanje().podesavanja.stabloSklopljeno);
document.documentElement.dataset.temaKoda = temaKodaSada();

dugmeStabla.addEventListener("click", () => {
  const sklopljeno = dugmeStabla.getAttribute("aria-expanded") === "true";
  postaviStablo(sklopljeno);
  lokalno.promeni((stanje) => postaviPodesavanje(stanje, "stabloSklopljeno", sklopljeno));
});

document.querySelector("#resetuj").addEventListener("click", resetujRadnu);
document.querySelector("#ucitaj").addEventListener("click", ucitajLekciju);
document.querySelector("#sacuvaj-radnu").addEventListener("click", sacuvajRadnu);
document.querySelector("#moj-kod").addEventListener("click", () => primeniDogadaj({ tip: "radna" }));
document.querySelector("#lekcija").addEventListener("click", () => primeniDogadaj({ tip: "ugradjena" }));
poveziPrimer();
document.querySelector("#pregled-osvezi").addEventListener("click", osveziPregled);
document.querySelector("#pregled-konzola-obrisi").addEventListener("click", ocistiKonzolu);
window.addEventListener("message", (event) => {
  if (!pregledStrana || event.source !== pregledStrana.contentWindow) return;
  if (event.origin !== location.origin && event.origin !== "null") return;
  const zapis = porukaKonzole(event.data);
  if (!zapis || zapis.generacija !== konzolaGeneracija) return;
  if (zapis.nivo === "clear") {
    ocistiKonzolu();
    return;
  }
  dodajZapisKonzole(zapis);
});

function osveziTypeahead() {
  const stavke = predlozi(dokument, pojmovi, q.value);
  typeahead.replaceChildren();
  typeahead.hidden = stavke.length === 0;
  q.setAttribute("aria-expanded", String(stavke.length > 0));
  typeaheadIndeks = stavke.length ? 0 : -1;
  stavke.forEach((stavka, indeks) => {
    const li = document.createElement("li");
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.setAttribute("role", "option");
    dugme.setAttribute("aria-selected", String(indeks === typeaheadIndeks));
    if (stavka.vrsta === "pojam") {
      const ime = document.createElement("strong");
      ime.textContent = stavka.ime;
      const def = document.createElement("small");
      def.textContent = stavka.definicija;
      dugme.append(ime, def);
      if (stavka.izbegava) {
        const izb = document.createElement("small");
        izb.textContent = stavka.izbegava;
        dugme.append(izb);
      }
    } else {
      dugme.textContent = stavka.vrsta === "pitanje"
        ? [stavka.oznaka, stavka.tekst].filter(Boolean).join(" ")
        : stavka.naslov || stavka.tekst;
    }
    dugme.addEventListener("click", () => odaberiPredlog(stavka));
    li.append(dugme);
    typeahead.append(li);
  });
}

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const stavke = predlozi(dokument, pojmovi, q.value);
  if (stavke.length) odaberiPredlog(stavke[Math.max(typeaheadIndeks, 0)]);
});

q.addEventListener("input", osveziTypeahead);
q.addEventListener("keydown", (event) => {
  const stavke = [...typeahead.querySelectorAll("button")];
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (!stavke.length) return;
    typeaheadIndeks += event.key === "ArrowDown" ? 1 : -1;
    if (typeaheadIndeks < 0) typeaheadIndeks = stavke.length - 1;
    if (typeaheadIndeks >= stavke.length) typeaheadIndeks = 0;
    stavke.forEach((dugme, indeks) => dugme.setAttribute("aria-selected", String(indeks === typeaheadIndeks)));
    stavke[typeaheadIndeks].scrollIntoView({ block: "nearest" });
  } else if (event.key === "Escape") {
    if (!typeahead.hidden) {
      typeahead.hidden = true;
      q.setAttribute("aria-expanded", "false");
    } else {
      q.blur();
    }
  }
});

function skrolujTekst(smer) {
  const koren = document.scrollingElement || document.documentElement;
  const korak = window.innerHeight / 2;
  const max = Math.max(0, koren.scrollHeight - koren.clientHeight);
  koren.scrollTop = Math.min(max, Math.max(0, koren.scrollTop + smer * korak));
}

function pomeriKorakTasterom(smer) {
  if (uvod) return;
  const item = lecture();
  if (!item?.steps.length) return;
  const i = Math.min(indeksKoraka(), item.steps.length - 1);
  const sledeci = i + smer;
  if (sledeci < 0 || sledeci >= item.steps.length) return;
  korakPoCasu.set(cas, sledeci);
  sakrijPanelSelekcije();
  renderLecture();
}

function pomeriTemuTasterom(smer) {
  if (uvod) {
    if (smer > 0) otvoriTemu(1);
    return;
  }
  if (smer < 0 && cas <= 1) {
    otvoriUvod();
    return;
  }
  const sledeca = pomeriTemu(cas, smer, dokument.trajanjeTema);
  if (sledeca !== cas) otvoriTemu(sledeca);
}

function otvoriDeoTasterom(ime) {
  if (uvod || deo === ime) return;
  otvoriDeo(ime);
}

function tasterUnosa(cilj) {
  if (document.querySelector("dialog[open]")) return true;
  if (!(cilj instanceof Element)) return false;
  return Boolean(cilj.closest("input, textarea, select, [contenteditable='true'], .cm-editor, [role='listbox'], [role='menu']"));
}

window.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
  if (tasterUnosa(event.target)) return;
  const slovo = event.key.length === 1 ? event.key.toLowerCase() : "";
  if (!slovo) return;
  if (event.shiftKey) {
    if (slovo === "j") {
      event.preventDefault();
      pomeriTemuTasterom(1);
    } else if (slovo === "k") {
      event.preventDefault();
      pomeriTemuTasterom(-1);
    }
    return;
  }
  if (slovo === "j") {
    event.preventDefault();
    skrolujTekst(1);
  } else if (slovo === "k") {
    event.preventDefault();
    skrolujTekst(-1);
  } else if (slovo === "h") {
    event.preventDefault();
    pomeriKorakTasterom(-1);
  } else if (slovo === "l") {
    event.preventDefault();
    pomeriKorakTasterom(1);
  } else if (slovo === "u") {
    event.preventDefault();
    otvoriDeoTasterom("koraci");
  } else if (slovo === "i") {
    event.preventDefault();
    otvoriDeoTasterom("diskusija");
  } else if (slovo === "o") {
    event.preventDefault();
    otvoriDeoTasterom("editor");
  }
});

window.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    q.focus();
  }
});

document.querySelector("#pomoc").addEventListener("click", () => {
  document.querySelector("#pomoc-dijalog").showModal();
});

const casTabovi = document.querySelector(".cas-tabovi");
const trakaCasaEl = document.querySelector("#traka-casa");
const casGlava = document.querySelector(".cas-glava");

function postaviTabove() {
  if (!casTabovi) return;
  const izvoz = document.querySelector("#izvoz-omot");
  if (usko()) {
    if (casTabovi.parentElement !== casGlava) mobilNavRed.insertAdjacentElement("afterend", casTabovi);
    if (izvoz && izvoz.parentElement !== casGlava) document.querySelector("#definicija")?.before(izvoz);
  } else {
    if (casTabovi.parentElement !== trakaCasaEl) trakaCasaEl.append(casTabovi);
    if (izvoz && izvoz.parentElement !== trakaCasaEl) trakaCasaEl.append(izvoz);
  }
}

function osveziIzvoz() {
  const naUvodu = uvod;
  const dugme = document.querySelector("#izvoz-dugme");
  if (dugme) dugme.disabled = naUvodu;
  for (const stavka of document.querySelectorAll("#izvoz-meni [data-izvoz]")) stavka.disabled = naUvodu;
}

async function izvrsiIzvoz(vrsta) {
  if (uvod) return;
  const tema = sirovaTema(cas);
  const korak = siroviKorak(cas, indeksKoraka());
  if (!tema || !korak) return;
  if (vrsta === "korak-md") preuzmiTekst(imeIzvoza(korak.naslov, "md"), markdownKoraka(korak, indeksKoraka() + 1));
  else if (vrsta === "tema-md") preuzmiTekst(imeIzvoza(tema.naslov, "md"), markdownTeme(tema));
  else if (vrsta === "korak-pdf") await stampajHtml(htmlKoraka(korak, indeksKoraka() + 1));
  else if (vrsta === "tema-pdf") await stampajHtml(htmlTeme(tema));
}

function poveziIzvoz() {
  const dugme = document.querySelector("#izvoz-dugme");
  const panel = document.querySelector("#izvoz-meni");
  if (!dugme || !panel) return;
  const pad = napraviPadajucu({
    dugme,
    panel,
    stavke: () => [...panel.querySelectorAll("[role='menuitem']:not(:disabled)")],
  });
  panel.addEventListener("click", (dogadjaj) => {
    const stavka = dogadjaj.target.closest("[data-izvoz]");
    if (!stavka || stavka.disabled) return;
    pad.zatvori(false);
    void izvrsiIzvoz(stavka.dataset.izvoz);
  });
}

const trakaCasa = napraviTrakuCasa({
  naUvod: () => otvoriUvod(),
  naTemu: (n) => otvoriTemu(n),
  naKorak: (ki) => {
    korakPoCasu.set(cas, ki);
    sakrijPanelSelekcije();
    renderLecture();
  },
});

function modSada() {
  return modPredavanja() ? "predavanja" : "samostalni";
}

function postaviMod(mod) {
  const sledeci = mod === "samostalni" ? "samostalni" : "predavanja";
  const sacuvan = lokalno.stanje().podesavanja.mod;
  if (sacuvan !== sledeci) lokalno.promeni((stanje) => postaviPodesavanje(stanje, "mod", sledeci));
  if (document.documentElement.dataset.mod === sledeci) {
    osveziOpcije();
    return;
  }
  document.documentElement.dataset.mod = sledeci;
  if (!uvod && deo !== "editor") deo = podrazumevaniDeo();
  renderLecture();
}

function postaviSkalu(skala) {
  if (!SKALE_FONTA.includes(skala)) return;
  document.documentElement.style.setProperty("--skala-fonta", skala);
  lokalno.promeni((stanje) => postaviPodesavanje(stanje, "font", skala));
  osveziOpcije();
}

function temaSada() {
  const zakucana = document.documentElement.dataset.tema;
  if (PALETE_SAJTA.some(([id]) => id === zakucana)) return zakucana;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "pesak" : "ugalj";
}

function zakucajTemu(id) {
  document.documentElement.dataset.tema = id;
  lokalno.promeni((stanje) => postaviPaletu(stanje, id));
  osveziOpcije();
  osveziMermaid();
}

function primeniStanje() {
  if (lokalno.stanje().podesavanja.jezik !== jezik()) {
    promeniJezik(lokalno.stanje().podesavanja.jezik, lokalno);
    return;
  }
  const stanje = lokalno.stanje();
  const koren = document.documentElement;
  if (stanje.paleta) koren.dataset.tema = stanje.paleta;
  else delete koren.dataset.tema;
  koren.dataset.mod = stanje.podesavanja.mod === "samostalni" ? "samostalni" : "predavanja";
  koren.style.setProperty("--skala-fonta", stanje.podesavanja.font);
  koren.dataset.temaKoda = temaKodaIz(stanje.podesavanja.pozadinaKoda);
  postaviStablo(stanje.podesavanja.stabloSklopljeno);
  korakPoCasu.clear();
  deo = podrazumevaniDeo();
  osveziMermaid();
  renderLecture();
}

const kontekstOpcija = {
  ikonica,
  lokalno,
  paletaSada: temaSada,
  zakucajTemu,
  skalaFonta,
  postaviSkalu,
  modSada,
  postaviMod,
  primeniStanje,
  postaviJezik: novi => promeniJezik(novi, lokalno),
  obrisiProgres() {
    lokalno.obrisi();
    primeniStanje();
    prviIzbor.pokaziAkoTreba();
  },
};
const opcije = napraviOpcije(kontekstOpcija);
const mobilOpcije = mobilOpcijeMesto ? nacrtajOdeljke({ ...kontekstOpcija, prefiks: "mobil-opcije" }) : null;
if (mobilOpcije) mobilOpcijeMesto.append(mobilOpcije.koren);
const prviIzbor = napraviPrviIzbor(kontekstOpcija);

function otvoriBelesku(tema, korak) {
  if (uvod) deo = podrazumevaniDeo();
  korakPoCasu.set(tema, korak);
  uvod = false;
  cas = tema;
  rasklopiTemu(tema);
  sakrijPanelSelekcije();
  cekajFokus = false;
  fokusIzAdrese = null;
  renderLecture();
}

const kviz = napraviKviz({
  lekcije: () => lectures,
  temaSada() {
    if (uvod) return null;
    const item = lecture();
    if (!item) return null;
    return { tema: cas, naslov: item.title };
  },
});

const beleske = napraviBeleske({
  lokalno,
  korakSada() {
    const item = lecture();
    if (uvod || !item || !item.steps.length) return null;
    const i = Math.min(indeksKoraka(), item.steps.length - 1);
    return { tema: cas, korak: i, naslov: item.steps[i].naslov };
  },
  postojiKorak: (tema, korak) => korak < (lectures.find((item) => item.n === tema)?.steps.length ?? 0),
  naslovTeme(tema) {
    const item = lectures.find((sada) => sada.n === tema);
    return item ? t`Tema ${tema} – ${item.title}` : t`Tema ${tema}`;
  },
  otvoriKorak: otvoriBelesku,
});

function osveziOpcije() {
  opcije.osvezi();
  mobilOpcije?.osvezi();
}

postaviTabove();
poveziIzvoz();
osveziOpcije();

document.querySelector("a.ustanova")?.addEventListener("click", (dogadjaj) => {
  if (dogadjaj.button !== 0 || dogadjaj.metaKey || dogadjaj.ctrlKey || dogadjaj.shiftKey || dogadjaj.altKey) return;
  dogadjaj.preventDefault();
  otvoriUvod();
});

window.addEventListener("hashchange", naHash);
window.addEventListener("popstate", naHash);
document.addEventListener("focusin", (event) => {
  zapamtiBlok(event.target.closest?.(".sekcija-lekcije"));
});
document.addEventListener("pointerdown", (event) => {
  zapamtiBlok(event.target.closest?.(".sekcija-lekcije"));
});

for (const ime of ["koraci", "diskusija", "editor"]) {
  document.querySelector(`#tab-${ime}`).addEventListener("click", () => {
    otvoriDeo(ime);
  });
}

navPreklop.addEventListener("click", () => {
  navOtvoren = !navOtvoren;
  prikaziNav();
});
function otvoriMobilGradivo() {
  zatvoriMobilProfil();
  zatvoriMobilPretragu();
  zatvoriMobilPadMenije();
  deo = "koraci";
  cekajFokus = false;
  fokusIzAdrese = null;
  prikaziDeo();
  uskladiAdresu();
  navOtvoren = true;
  prikaziNav();
}

document.querySelector("#mobil-kor-nazad")?.addEventListener("click", () => {
  const item = lecture();
  const i = indeksKoraka();
  if (i > 0) {
    korakPoCasu.set(cas, i - 1);
    sakrijPanelSelekcije();
    renderLecture();
  }
});
document.querySelector("#mobil-kor-napred")?.addEventListener("click", () => {
  const item = lecture();
  const i = indeksKoraka();
  if (i < item.steps.length - 1) {
    korakPoCasu.set(cas, i + 1);
    sakrijPanelSelekcije();
    renderLecture();
  }
});
mobilNedPad?.addEventListener("click", prebaciMobilNedSheet);
mobilKorSredina?.addEventListener("click", prebaciMobilKorSheet);
document.querySelector("#mobil-ned-zatvori")?.addEventListener("click", zatvoriMobilIzborSheetove);
document.querySelector("#mobil-kor-zatvori")?.addEventListener("click", zatvoriMobilIzborSheetove);
mobilFtPodesavanja?.addEventListener("click", () => {
  zatvoriMobilNav();
  zatvoriMobilPretragu();
  zatvoriMobilIzborSheetove();
  profilOtvoren = !profilOtvoren;
  prikaziMobilProfil();
});
mobilFtPretraga?.addEventListener("click", () => {
  zatvoriMobilNav();
  zatvoriMobilProfil();
  zatvoriMobilIzborSheetove();
  pretragaOtvorena = !pretragaOtvorena;
  prikaziMobilPretragu();
});
mobilFtTema?.addEventListener("click", () => {
  zatvoriMobilNav();
  zatvoriMobilProfil();
  zatvoriMobilPretragu();
  prebaciMobilNedSheet();
});
mobilNavPrekidac?.addEventListener("click", () => {
  if (!usko()) return;
  const skrol = (window.scrollY || document.documentElement.scrollTop || 0) > MOBIL_SKROL_PRAG;
  mobilNavPrisilno = skrol ? !mobilNavPrisilno : false;
  osveziMobilGlavaSkrol();
});
document.querySelector("#mobil-profil-sacuvaj")?.addEventListener("click", (dogadjaj) => beleske.uredjivac.otvori(dogadjaj.currentTarget));
document.querySelector("#mobil-profil-kviz")?.addEventListener("click", () => {
  zatvoriMobilSheetove();
  kviz.otvori();
});
document.querySelector("#mobil-profil-beleske")?.addEventListener("click", () => beleske.otvoriSve());
mobilZavesa?.addEventListener("click", zatvoriMobilSheetove);
if (usko()) navOtvoren = false;
let bioMobil = usko();
prikaziNav();
prikaziMobilProfil();
prikaziMobilPretragu();
window.addEventListener("resize", () => {
  const sadaMobil = usko();
  if (sadaMobil !== bioMobil) {
    if (sadaMobil) navOtvoren = false;
    else if (!navOtvoren) navOtvoren = true;
    bioMobil = sadaMobil;
    if (deo === "editor") primeniDogadaj({ tip: "ekran" });
  }
  prikaziNav();
  prikaziMobilProfil();
  prikaziMobilPretragu();
  postaviTabove();
});

const navOmot = document.querySelector(".nav-omot");
let vrhNavaZakazan = false;
let visinaVrha = -1;
function postaviVrhNava() {
  vrhNavaZakazan = false;
  const vrh = document.querySelector(".top");
  if (vrh) {
    const visina = vrh.getBoundingClientRect().height;
    if (Math.abs(visina - visinaVrha) >= 0.5) {
      visinaVrha = visina;
      document.documentElement.style.setProperty("--visina-vrha", `${visina}px`);
    }
  }
  navOmot.style.setProperty("--nav-vrh", `${Math.max(0, navOmot.getBoundingClientRect().top)}px`);
}
function zakaziVrhNava() {
  if (vrhNavaZakazan) return;
  vrhNavaZakazan = true;
  requestAnimationFrame(postaviVrhNava);
}
window.addEventListener("scroll", zakaziVrhNava, { passive: true });
window.addEventListener(
  "scroll",
  () => {
    osveziMobilGlavaSkrol();
  },
  { passive: true },
);
window.addEventListener("resize", zakaziVrhNava);
new ResizeObserver(zakaziVrhNava).observe(document.querySelector(".top"));

traka.addEventListener("pointerdown", (event) => {
  if (usko()) return;
  event.preventDefault();
  const pomeri = (e) => pomeriUdeo(e.clientX);
  const kraj = () => {
    window.removeEventListener("pointermove", pomeri);
    window.removeEventListener("pointerup", kraj);
  };
  window.addEventListener("pointermove", pomeri);
  window.addEventListener("pointerup", kraj);
  pomeri(event);
});

traka.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  udeoEditora += event.key === "ArrowLeft" ? 5 : -5;
  primeniUdeo();
});

primeniUdeo();

koraciPanel?.addEventListener(
  "touchstart",
  (dogadjaj) => {
    if (!usko() || deo !== "koraci") return;
    if (dogadjaj.target.closest("input, textarea, select, button, a, label, .cm-editor, .cm-content, pre, .option, .birac-meni")) {
      return;
    }
    const dodir = dogadjaj.touches[0] || dogadjaj.changedTouches[0];
    if (!dodir) return;
    dodirKoraka = { x: dodir.clientX, y: dodir.clientY };
  },
  { passive: true },
);
koraciPanel?.addEventListener(
  "touchend",
  (dogadjaj) => {
    if (!dodirKoraka) return;
    const dodir = dogadjaj.changedTouches[0];
    const dx = dodir.clientX - dodirKoraka.x;
    const dy = dodir.clientY - dodirKoraka.y;
    dodirKoraka = null;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
    pomeriKorakPrstom(dx);
  },
  { passive: true },
);
koraciPanel?.addEventListener("touchcancel", () => {
  dodirKoraka = null;
});

function vezniSwipeTeme(element) {
  element?.addEventListener(
    "touchstart",
    (dogadjaj) => {
      if (!usko()) return;
      if (dogadjaj.target.closest("button, a, input, textarea, .korak-red, .tema-red")) return;
      const dodir = dogadjaj.touches[0] || dogadjaj.changedTouches[0];
      if (!dodir) return;
      dodirTeme = { x: dodir.clientX, y: dodir.clientY, u: element };
    },
    { passive: true },
  );
  element?.addEventListener(
    "touchend",
    (dogadjaj) => {
      if (!dodirTeme || dodirTeme.u !== element) return;
      const dodir = dogadjaj.changedTouches[0];
      const dx = dodir.clientX - dodirTeme.x;
      const dy = dodir.clientY - dodirTeme.y;
      dodirTeme = null;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.1) return;
      pomeriTemuPrstom(dx);
    },
    { passive: true },
  );
  element?.addEventListener("touchcancel", () => {
    if (dodirTeme?.u === element) dodirTeme = null;
  });
}
vezniSwipeTeme(mobilNavTraka);
vezniSwipeTeme(mobilGradivoZaglavlje);

function mozePovuciIzborSheet(dogadjaj, sheet) {
  if (dogadjaj.target.closest(".mobil-sheet-hvat, .mobil-izbor-sheet-h")) return true;
  return sheet.scrollTop <= 0;
}

function vezniPovuciNadole(element, zatvori) {
  element?.addEventListener(
    "touchstart",
    (dogadjaj) => {
      if (!usko()) return;
      const dodir = dogadjaj.touches[0] || dogadjaj.changedTouches[0];
      if (!dodir) return;
      dodirSheet = { x: dodir.clientX, y: dodir.clientY, zatvori };
    },
    { passive: true },
  );
  element?.addEventListener(
    "touchend",
    (dogadjaj) => {
      if (!dodirSheet || dodirSheet.zatvori !== zatvori) return;
      const dodir = dogadjaj.changedTouches[0];
      const dx = dodir.clientX - dodirSheet.x;
      const dy = dodir.clientY - dodirSheet.y;
      dodirSheet = null;
      if (dy < 72 || dy < Math.abs(dx) * 1.1) return;
      zatvori();
    },
    { passive: true },
  );
  element?.addEventListener("touchcancel", () => {
    if (dodirSheet?.zatvori === zatvori) dodirSheet = null;
  });
}

function vezniPovuciNadoleIzborSheet(sheet, zatvori) {
  if (!sheet) return;
  sheet.addEventListener(
    "touchstart",
    (dogadjaj) => {
      if (!usko()) return;
      if (!mozePovuciIzborSheet(dogadjaj, sheet)) return;
      const dodir = dogadjaj.touches[0] || dogadjaj.changedTouches[0];
      if (!dodir) return;
      dodirSheet = { x: dodir.clientX, y: dodir.clientY, zatvori, sheet };
    },
    { passive: true },
  );
  sheet.addEventListener(
    "touchend",
    (dogadjaj) => {
      if (!dodirSheet || dodirSheet.sheet !== sheet || dodirSheet.zatvori !== zatvori) return;
      const dodir = dogadjaj.changedTouches[0];
      const dx = dodir.clientX - dodirSheet.x;
      const dy = dodir.clientY - dodirSheet.y;
      dodirSheet = null;
      if (dy < 72 || dy < Math.abs(dx) * 1.1) return;
      zatvori();
    },
    { passive: true },
  );
  sheet.addEventListener("touchcancel", () => {
    if (dodirSheet?.sheet === sheet) dodirSheet = null;
  });
}
vezniPovuciNadole(mobilGradivoZaglavlje, zatvoriMobilNav);
vezniPovuciNadole(mobilPodesavanja?.querySelector(".mobil-sheet-hvat"), zatvoriMobilProfil);
vezniPovuciNadole(mobilPretraga?.querySelector(".mobil-sheet-hvat"), zatvoriMobilPretragu);
vezniPovuciNadoleIzborSheet(mobilNedSheet, zatvoriMobilIzborSheetove);
vezniPovuciNadoleIzborSheet(mobilKorSheet, zatvoriMobilIzborSheetove);

const pocetno = lokalno.stanje().mesto;
const pocetnaAdresa = procitajMesto(zapisAdrese());
if (!primeniHash()) {
  if (pocetnaAdresa.vrsta === "uvod" || pocetnaAdresa.vrsta === "prazno") uvod = true;
  else if (pocetno.tema >= 1 && pocetno.tema <= dokument.trajanjeTema) {
    uvod = false;
    cas = pocetno.tema;
  }
}
async function pripremiUredjivanje() {
  if (bezServera) return;
  try {
    const odgovor = await fetch(`/kurs${jezik() === "en" ? ".en" : ""}.json?sveze=${Date.now()}`, { cache: "no-store" });
    if (!odgovor.ok) return;
    const sveze = izEngleskog(await odgovor.json());
    for (const kljuc of Object.keys(dokument)) {
      if (!(kljuc in sveze)) delete dokument[kljuc];
    }
    Object.assign(dokument, sveze);
    osveziLekcije();
  } catch {
    /* ostaje ugrađeni kurs */
  }
}

Promise.all([
  (bezServera ? Promise.resolve({ ok: false }) : fetch(`/recnik?lang=${jezik()}`))
    .then(odgovor => odgovor.ok ? odgovor : fetch(new URL(jezik() === "en" ? "../../kursevi/web_programiranje/GLOSSARY.en.md" : "../../kursevi/web_programiranje/GLOSSARY.md", import.meta.url)))
    .then((odgovor) => odgovor.ok ? odgovor.text() : "")
    .catch(() => ""),
  ucitajIkonice(),
  pripremiUredjivanje(),
]).then(([tekst]) => {
  if (tekst) pojmovi = pojmoviIzTeksta(tekst);
  stranicaSpremna = true;
  urediSadrzaj.osvezi = () => renderLecture();
  urediSadrzaj.potvrdiIzmenu = potvrdiIzmenuSadrzaja;
  urediSadrzaj.otkazi = otkaziIzmenu;
  if (urediSadrzaj.aktivan) urediSadrzaj.istorija.osveziReferencu();
  izHasha = cekajFokus;
  renderLecture();
  prviIzbor.pokaziAkoTreba();
});

if (urediSadrzaj.aktivan) {
  document.addEventListener("input", (dogadjaj) => {
    if (!dogadjaj.target.closest(".uredjivi-editor")) return;
    zakaziUpisNacrta();
  });
  document.addEventListener("change", (dogadjaj) => {
    if (!dogadjaj.target.closest(".uredjivi-editor")) return;
    zakaziUpisNacrta();
  });
  window.addEventListener("keydown", (dogadjaj) => {
    if (!dogadjaj.ctrlKey && !dogadjaj.metaKey) return;
    if (dogadjaj.target.closest("input, textarea, [contenteditable='true']")) return;
    const kljuc = dogadjaj.key.toLowerCase();
    if (kljuc === "z" && !dogadjaj.shiftKey) {
      dogadjaj.preventDefault();
      void korakIstorije(true);
      return;
    }
    if (kljuc === "y" || (kljuc === "z" && dogadjaj.shiftKey)) {
      dogadjaj.preventDefault();
      void korakIstorije(false);
    }
  });
}
izHasha = cekajFokus;
renderLecture();
