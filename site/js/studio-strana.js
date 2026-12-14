import { t, jezik } from "./i18n.js";
import { samoCitanje } from "./rezim.js";
import { nacrtajFiguru } from "./crtez.js";
import { bezRucneNumeracije, oznakaPitanja } from "./pitanje-broj.js";
import { porukaOdbijanja } from "./uredi-sadrzaj.js";
import { blokoviTeksta, imaMermaid, nacrtajMermaid } from "./mermaid.js";
import {
  dodajKorak,
  dodajTemu,
  dodajOpciju,
  dodajOznaku,
  dodajCvor,
  dodajPojam,
  indeksPoslePremestanja,
  oznaciOdgovor,
  postaviPokret,
  postaviVrstuFigure,
  postaviVrstuKoraka,
  prazanKurs,
  preduslovTeme,
  premestiKorak,
  premestiTemu,
  premestiOpciju,
  premestiPojam,
  procitajTekst,
  spremiTekst,
  ukloniCvor,
  ukloniKorak,
  ukloniTemu,
  ukloniOpciju,
  ukloniOznaku,
  ukloniPojam,
  postaviSemuKursa,
  vrstaKoraka,
} from "./studio.js";

const KLJUC = jezik() === "en" ? "studio:kurs:en" : "studio:kurs";
const spisak = document.querySelector("#spisak");
const rad = document.querySelector("#rad");

let kurs = prazanKurs();
let izbor = { vrsta: "kurs" };
let prljavo = false;
let potvrda = null;
let fokus = null;
let nacrtRok = 0;

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [kljuc, vrednost] of Object.entries(attrs)) {
    if (kljuc === "pressed") {
      node.setAttribute("aria-pressed", vrednost ? "true" : "false");
      continue;
    }
    if (vrednost == null || vrednost === false) continue;
    if (kljuc === "class") node.className = vrednost;
    else if (kljuc === "text") node.textContent = vrednost;
    else node.setAttribute(kljuc, vrednost === true ? "" : String(vrednost));
  }
  for (const dete of [].concat(children)) {
    if (dete == null || dete === false) continue;
    node.append(dete.nodeType ? dete : document.createTextNode(String(dete)));
  }
  return node;
}

function dugme(natpis, onClick, attrs = {}) {
  const node = el("button", { type: "button", text: natpis, ...attrs });
  node.addEventListener("click", onClick);
  return node;
}

function poljeSaDijagramom(natpis, vrednost, onInput, opcije) {
  const pregled = el("div", { class: "mermaid-pregled" });
  let rok = 0;
  const osvezi = (tekst) => {
    clearTimeout(rok);
    if (!imaMermaid(tekst)) {
      pregled.replaceChildren();
      return;
    }
    rok = setTimeout(() => {
      if (!pregled.isConnected) return;
      pregled.replaceChildren();
      for (const blok of blokoviTeksta(tekst)) {
        if (blok.vrsta !== "mermaid") continue;
        const dijagram = document.createElement("div");
        dijagram.className = "figura figura-mermaid";
        pregled.append(dijagram);
        void nacrtajMermaid(dijagram, blok.izvor);
      }
    }, 180);
  };
  osvezi(vrednost ?? "");
  return el("div", { class: "sa-dijagramom" }, [
    polje(natpis, vrednost, (sadrzaj) => {
      onInput(sadrzaj);
      osvezi(sadrzaj);
    }, opcije),
    pregled,
  ]);
}

function polje(natpis, vrednost, onInput, opcije = {}) {
  const input = document.createElement(opcije.visered ? "textarea" : "input");
  if (opcije.visered) input.rows = opcije.redovi || 4;
  else input.type = opcije.tip || "text";
  input.value = vrednost ?? "";
  input.autocomplete = "off";
  input.spellcheck = !opcije.kod;
  if (opcije.kod) input.className = "kod";
  if (opcije.id) input.id = opcije.id;
  input.addEventListener("input", () => {
    onInput(opcije.tip === "number" ? broj(input.value) : input.value);
    oznaciPrljavo();
  });
  return el("label", { class: "polje" }, [el("span", { text: natpis }), input]);
}

function sekcija(naslov, deca) {
  return el("section", { class: "sekcija" }, [el("h2", { text: naslov }), ...deca]);
}

function broj(tekst) {
  const n = Number(tekst);
  return Number.isFinite(n) ? n : 0;
}

function brojTema(n) {
  const ostatak = n % 10;
  const deset = n % 100;
  if (ostatak === 1 && deset !== 11) return t`${n} tema`;
  if (ostatak >= 2 && ostatak <= 4 && (deset < 12 || deset > 14)) return t`${n} teme`;
  return t`${n} tema`;
}

function oznaciPrljavo() {
  prljavo = true;
  osveziZaglavlje();
  clearTimeout(nacrtRok);
  nacrtRok = setTimeout(() => {
    try {
      localStorage.setItem(KLJUC, spremiTekst(kurs));
    } catch {
      /* nacrt ne mora da stane u browser */
    }
  }, 300);
}

function osveziZaglavlje() {
  document.querySelector("#ime-kursa").textContent = kurs.naslov || t("Studio");
  document.title = t`Studio · ${kurs.naslov || "kurs"}`;
  const stanje = document.querySelector("#stanje");
  stanje.textContent = `${brojTema(kurs.teme.length)} · ${prljavo ? t("nesačuvano") : "kurs.json"}`;
  stanje.className = prljavo ? "stanje prljavo" : "stanje";
}

function postaviPoruku(tekst, vrsta) {
  const node = document.querySelector("#poruka");
  node.textContent = tekst;
  node.className = `poruka ${vrsta || ""}`;
}

function nacrtaj() {
  osveziZaglavlje();
  nacrtajSpisak();
  nacrtajRad();
}

function nacrtajSpisak() {
  const skrol = spisak.scrollTop;
  const deca = [
    redListe(
      stavka(t("Kurs"), izbor.vrsta === "kurs", () => izaberi({ vrsta: "kurs" }), kurs.naslov || t("Bez naslova")),
      null
    ),
  ];
  kurs.teme.forEach((tema, indeks) => {
    const otvorena = izbor.vrsta !== "kurs" && izbor.tema === indeks;
    const dugmeTeme = el("button", {
      type: "button",
      class: "stavka",
      "data-uloga": "tema",
      "data-indeks": String(indeks),
    });
    if (izbor.vrsta === "tema" && izbor.tema === indeks) dugmeTeme.setAttribute("aria-current", "true");
    dugmeTeme.append(
      el("span", { class: "broj", text: String(indeks + 1) }),
      el("span", { class: "ime" }, [
        el("span", { class: "ime-tekst", text: tema.naslov || t("Bez naslova") }),
        el("small", { text: t`${tema.steps.length} koraka` }),
      ])
    );
    dugmeTeme.addEventListener("click", () => izaberi({ vrsta: "tema", tema: indeks }));
    const akcije = el("div", { class: "akcije" }, [
      dugme("↑", () => premesti("tema", indeks, -1), {
        "aria-label": t("Pomeri temu gore"),
        disabled: indeks === 0 ? "" : null,
      }),
      dugme("↓", () => premesti("tema", indeks, 1), {
        "aria-label": t("Pomeri temu dole"),
        disabled: indeks === kurs.teme.length - 1 ? "" : null,
      }),
      dugmeBrisanja(`tema:${indeks}`, t("Obriši temu"), () => {
        primeni(ukloniTemu(kurs, indeks), izborPosleBrisanjaTeme(indeks));
      }),
    ]);
    deca.push(redListe(dugmeTeme, akcije));
    if (!otvorena) return;
    const koraci = el("div", { class: "koraci" });
    tema.steps.forEach((korak, korakIndeks) => {
      const dugmeKoraka = el("button", {
        type: "button",
        class: "stavka",
        "data-uloga": "korak",
        "data-indeks": String(korakIndeks),
      });
      if (izbor.vrsta === "korak" && izbor.korak === korakIndeks) dugmeKoraka.setAttribute("aria-current", "true");
      dugmeKoraka.append(
        el("span", { class: "broj", text: String(korakIndeks + 1) }),
        el("span", { class: "ime-tekst", text: korak.naslov || t("Bez naslova") })
      );
      dugmeKoraka.addEventListener("click", () => izaberi({ vrsta: "korak", tema: indeks, korak: korakIndeks }));
      const akcijeKoraka = el("div", { class: "akcije" }, [
        dugme("↑", () => premesti("korak", korakIndeks, -1), {
          "aria-label": t("Pomeri korak gore"),
          disabled: korakIndeks === 0 ? "" : null,
        }),
        dugme("↓", () => premesti("korak", korakIndeks, 1), {
          "aria-label": t("Pomeri korak dole"),
          disabled: korakIndeks === tema.steps.length - 1 ? "" : null,
        }),
        tema.steps.length > 1
          ? dugmeBrisanja(`korak:${indeks}:${korakIndeks}`, t("Obriši korak"), () => {
              primeni(ukloniKorak(kurs, indeks, korakIndeks), izborPosleBrisanjaKoraka(indeks, korakIndeks));
            })
          : null,
      ]);
      koraci.append(redListe(dugmeKoraka, akcijeKoraka));
    });
    koraci.append(dugme(t("Dodaj korak"), () => dodajKorakNa(indeks), { class: "dodaj" }));
    deca.push(koraci);
  });
  deca.push(dugme(t("Dodaj temu"), () => dodajTemuNaKraj(), { class: "dodaj" }));
  spisak.replaceChildren(...deca);
  spisak.scrollTop = skrol;
  const tekuci = spisak.querySelector("[aria-current='true']");
  if (tekuci) tekuci.scrollIntoView({ block: "nearest" });
}

function redListe(glavno, akcije) {
  return el("div", { class: "red" }, [glavno, akcije]);
}

function stavka(natpis, trenutna, onClick, podnatpis) {
  const node = el("button", { type: "button", class: "stavka" });
  if (trenutna) node.setAttribute("aria-current", "true");
  node.append(el("span", { class: "ime" }, [el("span", { class: "ime-tekst", text: natpis }), podnatpis ? el("small", { text: podnatpis }) : null]));
  node.addEventListener("click", onClick);
  return node;
}

function dugmeBrisanja(kljuc, natpis, radnja) {
  const ceka = potvrda === kljuc;
  return dugme(ceka ? t("Potvrdi") : t("Obriši"), () => {
    if (potvrda !== kljuc) {
      potvrda = kljuc;
      nacrtaj();
      return;
    }
    radnja();
  }, { class: ceka ? "opasno ceka" : "opasno", "aria-label": natpis });
}

function nacrtajRad() {
  const isti = rad.dataset.izbor === kljucIzbora();
  const skrol = rad.scrollTop;
  rad.dataset.izbor = kljucIzbora();
  if (izbor.vrsta === "kurs") rad.replaceChildren(panelKursa());
  else if (izbor.vrsta === "tema") rad.replaceChildren(panelTeme(izbor.tema));
  else rad.replaceChildren(panelKoraka(izbor.tema, izbor.korak));
  if (fokus) {
    const cilj = rad.querySelector(fokus);
    fokus = null;
    if (cilj) cilj.focus();
    return;
  }
  rad.scrollTop = isti ? skrol : 0;
}

function kljucIzbora() {
  return `${izbor.vrsta}:${izbor.tema ?? ""}:${izbor.korak ?? ""}`;
}

function panelKursa() {
  return el("div", { class: "panel" }, [
    el("h1", { text: t("Kurs") }),
    el("p", {
      class: "uvod",
      text: t("Sačuvaj upisuje kurs.json, fajl koji čas otvara. Učitaj prima JSON koji prolazi kurs.json.schema. Preuzmi skida taj JSON."),
    }),
    el("p", {
      class: "uvod",
      text: t("Naslov i ustanova su zaglavlje časa. Ishod teme je podnaslov u spisku. Tab Diskusija (podrazumevano) nosi pitalicu otvorenog koraka i obrazloženje; na poslednjem koraku ispod stoji diskusija cele teme. Tab Gradivo daje tekst, ključnu ideju, isečak ili crtež — bez pitalice. Delić ulazi u fajl, a prethodni delići stoje kao Već u fajlu. Ugrađena verzija je Lekcija u editoru. Izlaz je rečenica na poslednjem koraku u Diskusiji, a pojmovi se uređuju ovde."),
    }),
    el("div", { class: "mreza" }, [
      polje(t("Naslov"), kurs.naslov, (vrednost) => {
        kurs.naslov = vrednost;
        osveziZaglavlje();
        const ime = spisak.querySelector(".stavka .ime-tekst");
        if (ime) ime.textContent = vrednost || t("Bez naslova");
      }, { id: "naslov-polje" }),
      polje(t("Slika"), kurs.slika, (vrednost) => { kurs.slika = vrednost; }),
      polje(t("Oznaka"), kurs.oznaka, (vrednost) => { kurs.oznaka = vrednost; }),
      polje(t("Ustanova"), kurs.ustanova, (vrednost) => { kurs.ustanova = vrednost; }),
      polje(t("Red ustanove"), kurs.ustanovaRed, (vrednost) => { kurs.ustanovaRed = vrednost; }),
      polje(t("Bok ustanove"), kurs.ustanovaBok, (vrednost) => { kurs.ustanovaBok = vrednost; }),
      polje(t("Grb"), kurs.grb, (vrednost) => { kurs.grb = vrednost; }),
    ]),
    polje(t("Preduslov prve teme"), kurs.preduslovPrve, (vrednost) => { kurs.preduslovPrve = vrednost; }, { visered: true, redovi: 3 }),
  ]);
}

function panelTeme(indeks) {
  const tema = kurs.teme[indeks];
  const zbir = tema.steps.reduce((zbirMinuta, korak) => zbirMinuta + (Number(korak.minuta) || 0), 0);
  return el("div", { class: "panel" }, [
    el("header", { class: "rad-h" }, [
      el("p", { class: "meta", text: t`Tema ${indeks + 1} od ${kurs.teme.length}` }),
      el("h1", { id: "naslov-prikaz", text: tema.naslov || t("Bez naslova") }),
      el("p", { class: "meta", text: t`${tema.steps.length} koraka · koraci ${zbir} min · čas ${tema.minuta || 0} min` }),
      el("div", { class: "red-akcija" }, [
        dugme(t("Dodaj korak"), () => dodajKorakNa(indeks)),
        dugmeBrisanja(`tema:${indeks}`, t("Obriši temu"), () => {
          primeni(ukloniTemu(kurs, indeks), izborPosleBrisanjaTeme(indeks));
        }),
      ]),
    ]),
    sekcija(t("Tema"), [
      polje(t("Naslov"), tema.naslov, (vrednost) => {
        tema.naslov = vrednost;
        osveziNatpisTeme(indeks, vrednost);
      }, { id: "naslov-polje" }),
      polje(t("Ikona"), tema.ikona || "", (vrednost) => {
        if (vrednost) tema.ikona = vrednost;
        else delete tema.ikona;
      }),
      polje(t("Slika"), tema.slika || "", (vrednost) => {
        if (vrednost) tema.slika = vrednost;
        else delete tema.slika;
      }),
      polje(t("Podnaslov"), tema.podnaslov, (vrednost) => { tema.podnaslov = vrednost; }, { visered: true, redovi: 2 }),
      polje(t("Ishod"), tema.ishod, (vrednost) => { tema.ishod = vrednost; }, { visered: true, redovi: 2 }),
      polje(t("Minuta"), tema.minuta, (vrednost) => { tema.minuta = vrednost; }, { tip: "number" }),
      el("p", { class: "meta", text: t`Preduslov: ${preduslovTeme(kurs, indeks + 1) || "—"}` }),
    ]),
    sekcija(t("Diskusija"), [
      polje(t("Problem"), tema.problem, (vrednost) => { tema.problem = vrednost; }, { visered: true, redovi: 3 }),
      polje(t("Pretpostavka"), tema.pretpostavka, (vrednost) => { tema.pretpostavka = vrednost; }, { visered: true, redovi: 2 }),
      blokOpcija(tema, "options"),
      polje(t("Izlaz"), tema.izlaz, (vrednost) => { tema.izlaz = vrednost; }, { visered: true, redovi: 2 }),
    ]),
    sekcija(t("Rezerva"), rezervaPolja(tema)),
    sekcija(t("Pojmovi"), [blokPojmova(tema)]),
  ]);
}

function panelKoraka(temaIndeks, indeks) {
  const tema = kurs.teme[temaIndeks];
  const korak = tema.steps[indeks];
  return el("div", { class: "panel" }, [
    el("header", { class: "rad-h" }, [
      el("p", { class: "meta", text: t`${tema.naslov || t("Tema")} · korak ${indeks + 1} od ${tema.steps.length}` }),
      el("h1", { id: "naslov-prikaz", text: korak.naslov || t("Bez naslova") }),
      el("div", { class: "hod" }, [
        dugme(t("Prethodni"), () => izaberi({ vrsta: "korak", tema: temaIndeks, korak: indeks - 1 }), {
          disabled: indeks === 0 ? "" : null,
        }),
        dugme(t("Sledeći"), () => izaberi({ vrsta: "korak", tema: temaIndeks, korak: indeks + 1 }), {
          disabled: indeks === tema.steps.length - 1 ? "" : null,
        }),
        dugme(t("Dodaj ispod"), () => dodajKorakNa(temaIndeks, indeks + 1)),
        tema.steps.length > 1
          ? dugmeBrisanja(`korak:${temaIndeks}:${indeks}`, t("Obriši korak"), () => {
              primeni(ukloniKorak(kurs, temaIndeks, indeks), izborPosleBrisanjaKoraka(temaIndeks, indeks));
            })
          : null,
      ]),
    ]),
    sekcija(t("Korak"), [
      el("div", { class: "mreza" }, [
        polje(t("Naslov"), korak.naslov, (vrednost) => {
          korak.naslov = vrednost;
          osveziNatpisKoraka(indeks, vrednost);
        }, { id: "naslov-polje" }),
        polje(t("Nivo"), korak.nivo, (vrednost) => { korak.nivo = vrednost; }),
        polje(t("Minuta"), korak.minuta, (vrednost) => { korak.minuta = vrednost; }, { tip: "number" }),
      ]),
      poljeSaDijagramom(t("Tekst"), korak.tekst, (vrednost) => { korak.tekst = vrednost; }, { visered: true, redovi: 6 }),
      poljeSaDijagramom(t("Ključna ideja"), korak.kljucnaIdeja, (vrednost) => { korak.kljucnaIdeja = vrednost; }, { visered: true, redovi: 3 }),
      el("p", { class: "meta", text: t("Blok ```mermaid u tekstu ili ključnoj ideji crta dijagram.") }),
    ]),
    sekcija(t("Sadržaj"), [sadrzajKoraka(korak)]),
    sekcija(t("Pitalice"), poljaPitalica(korak, indeks + 1)),
  ]);
}

function poljaPitalica(korak, brojKoraka) {
  if (!Array.isArray(korak.pitalice) || !korak.pitalice.length) {
    korak.pitalice = [
      {
        pitalica: korak.pitalica || "",
        opcije: korak.opcije || [],
        analizaPitalice: korak.analizaPitalice || "",
      },
    ];
  }
  return korak.pitalice.flatMap((p, i) => {
    if (i === 0) korak.opcije = p.opcije;
    const oznaka = oznakaPitanja(brojKoraka, i + 1);
    const tekst = bezRucneNumeracije(p.pitalica);
    if (typeof p.pitalica === "string" && p.pitalica !== tekst) p.pitalica = tekst;
    if (i === 0 && typeof korak.pitalica === "string") korak.pitalica = bezRucneNumeracije(korak.pitalica);
    return [
    polje(t`Pitanje ${oznaka}`, p.pitalica, (vrednost) => {
      p.pitalica = bezRucneNumeracije(vrednost);
      if (i === 0) korak.pitalica = p.pitalica;
    }, { visered: true, redovi: 2 }),
    blokOpcija(p, "opcije"),
    polje(t`Obrazloženje ${i + 1}`, p.analizaPitalice || "", (vrednost) => {
      p.analizaPitalice = vrednost;
      if (i === 0) korak.analizaPitalice = vrednost;
    }, { visered: true, redovi: 3 }),
  ];
  });
}

function rezervaPolja(tema) {
  if (!tema.rezerva || typeof tema.rezerva !== "object") {
    return [dugme(t("Dodaj rezervu"), () => {
      tema.rezerva = {
        problem: "",
        options: [
          { key: "A", text: "", ok: true, why: "" },
          { key: "B", text: "", ok: false, why: "" },
        ],
      };
      oznaciPrljavo();
      nacrtajRad();
    })];
  }
  return [
    polje(t("Problem rezerve"), tema.rezerva.problem, (vrednost) => { tema.rezerva.problem = vrednost; }, { visered: true, redovi: 3 }),
    blokOpcija(tema.rezerva, "options"),
  ];
}

function blokOpcija(vlasnik, poljeIme) {
  const kutija = el("div", { class: "opcije" });
  napuniOpcije(kutija, vlasnik, poljeIme);
  return kutija;
}

function napuniOpcije(kutija, vlasnik, poljeIme) {
  const opcije = Array.isArray(vlasnik[poljeIme]) ? vlasnik[poljeIme] : [];
  kutija.replaceChildren();
  opcije.forEach((opcija, indeks) => kutija.append(redOpcije(vlasnik, poljeIme, indeks)));
  kutija.append(dugme(t("Dodaj odgovor"), () => {
    dodajOpciju(niz(vlasnik, poljeIme));
    oznaciPrljavo();
    napuniOpcije(kutija, vlasnik, poljeIme);
    const polja = kutija.querySelectorAll("textarea");
    if (polja.length) polja[polja.length - 2].focus();
  }));
}

function redOpcije(vlasnik, poljeIme, indeks) {
  const opcije = vlasnik[poljeIme];
  const opcija = opcije[indeks];
  const tacan = dugme(opcija.key || "?", () => {
    oznaciOdgovor(opcije, indeks);
    oznaciPrljavo();
    napuniOpcije(tacan.closest(".opcije"), vlasnik, poljeIme);
  }, {
    class: "tacan",
    pressed: opcija.ok === true,
    title: t("Označi kao tačan odgovor"),
    "aria-label": t`Odgovor ${opcija.key} je tačan`,
  });
  const tekst = document.createElement("textarea");
  tekst.rows = 2;
  tekst.value = opcija.text || "";
  tekst.placeholder = t("Odgovor");
  tekst.addEventListener("input", () => { opcija.text = tekst.value; oznaciPrljavo(); });
  const zasto = document.createElement("textarea");
  zasto.rows = 2;
  zasto.value = opcija.why || "";
  zasto.placeholder = t("Zašto");
  zasto.addEventListener("input", () => { opcija.why = zasto.value; oznaciPrljavo(); });
  return el("div", { class: "opcija" }, [
    tacan,
    el("div", { class: "opcija-tekst" }, [tekst, zasto]),
    el("div", { class: "akcije" }, [
      dugme("↑", () => { premestiOpciju(opcije, indeks, -1); oznaciPrljavo(); napuniOpcije(tacan.closest(".opcije"), vlasnik, poljeIme); }, {
        "aria-label": t("Pomeri odgovor gore"),
        disabled: indeks === 0 ? "" : null,
      }),
      dugme("↓", () => { premestiOpciju(opcije, indeks, 1); oznaciPrljavo(); napuniOpcije(tacan.closest(".opcije"), vlasnik, poljeIme); }, {
        "aria-label": t("Pomeri odgovor dole"),
        disabled: indeks === opcije.length - 1 ? "" : null,
      }),
      dugme(t("Obriši"), () => { ukloniOpciju(opcije, indeks); oznaciPrljavo(); napuniOpcije(tacan.closest(".opcije"), vlasnik, poljeIme); }, {
        class: "opasno",
        "aria-label": t("Obriši odgovor"),
      }),
    ]),
  ]);
}

function blokPojmova(tema) {
  const kutija = el("div", { class: "pojmovi" });
  napuniPojmove(kutija, tema);
  return kutija;
}

function napuniPojmove(kutija, tema) {
  const pojmovi = Array.isArray(tema.pojmoviCasa) ? tema.pojmoviCasa : [];
  kutija.replaceChildren();
  pojmovi.forEach((pojam, indeks) => kutija.append(redPojma(tema, indeks)));
  kutija.append(dugme(t("Dodaj pojam"), () => {
    dodajPojam(tema);
    oznaciPrljavo();
    napuniPojmove(kutija, tema);
    const poslednji = kutija.querySelector(".pojam:last-child input");
    if (poslednji) poslednji.focus();
  }));
}

function redPojma(tema, indeks) {
  const pojam = tema.pojmoviCasa[indeks];
  const omot = el("div", { class: "pojam" });
  const osvezi = () => napuniPojmove(omot.closest(".pojmovi"), tema);
  omot.append(
    el("div", { class: "mreza" }, [
      polje(t("Ime"), pojam.name, (vrednost) => { pojam.name = vrednost; }),
      polje("Id", pojam.id, (vrednost) => { pojam.id = vrednost; }, { kod: true }),
      polje(t("Natuknica"), pojam.hint, (vrednost) => { pojam.hint = vrednost; }),
    ]),
    polje(t("Tekst"), pojam.body, (vrednost) => { pojam.body = vrednost; }, { visered: true, redovi: 3 }),
    polje(t("Kod"), pojam.code, (vrednost) => { pojam.code = vrednost; }, { visered: true, redovi: 3, kod: true }),
    el("div", { class: "akcije" }, [
      dugme("↑", () => { premestiPojam(tema, indeks, -1); oznaciPrljavo(); osvezi(); }, {
        "aria-label": t("Pomeri pojam gore"),
        disabled: indeks === 0 ? "" : null,
      }),
      dugme("↓", () => { premestiPojam(tema, indeks, 1); oznaciPrljavo(); osvezi(); }, {
        "aria-label": t("Pomeri pojam dole"),
        disabled: indeks === tema.pojmoviCasa.length - 1 ? "" : null,
      }),
      dugme(t("Obriši"), () => { ukloniPojam(tema, indeks); oznaciPrljavo(); osvezi(); }, {
        class: "opasno",
        "aria-label": t("Obriši pojam"),
      }),
    ])
  );
  return omot;
}

function sadrzajKoraka(korak) {
  const omot = el("div", { id: "sadrzaj-koraka" });
  napuniSadrzaj(omot, korak);
  return omot;
}

function napuniSadrzaj(omot, korak) {
  const vrsta = vrstaKoraka(korak);
  const birac = el("div", { class: "segment", role: "group", "aria-label": t("Vrsta koraka") }, [
    dugmeVrste(omot, korak, "prica", t("Priča"), vrsta),
    dugmeVrste(omot, korak, "fajl", t("Fajl"), vrsta),
    dugmeVrste(omot, korak, "figura", t("Figura"), vrsta),
  ]);
  const telo = vrsta === "fajl" ? poljaFajla(korak) : vrsta === "figura" ? poljaFigure(korak) : el("p", { class: "meta", text: t("Priča nema fajl ni figuru.") });
  omot.replaceChildren(birac, telo);
}

function dugmeVrste(omot, korak, vrsta, natpis, trenutna) {
  const kljuc = `vrsta:${vrsta}`;
  const gubitak = vrsta !== trenutna && imaGubitak(korak);
  const ceka = potvrda === kljuc;
  return dugme(ceka ? t("Potvrdi") : natpis, () => {
    if (vrsta === vrstaKoraka(korak)) return;
    if (gubitak && potvrda !== kljuc) {
      potvrda = kljuc;
      napuniSadrzaj(omot, korak);
      return;
    }
    potvrda = null;
    postaviVrstuKoraka(korak, vrsta);
    oznaciPrljavo();
    napuniSadrzaj(omot, korak);
  }, { pressed: trenutna === vrsta && !ceka });
}

function imaGubitak(korak) {
  const vrsta = vrstaKoraka(korak);
  if (vrsta === "prica") return false;
  if (vrsta === "fajl") return Boolean(korak.putanja || korak.isecak || korak.isecakNaslov || korak.delic || korak.original);
  return Boolean(korak.figura);
}

function poljaFajla(korak) {
  return el("div", { class: "polja-fajla" }, [
    polje(t("Putanja"), korak.putanja, (vrednost) => { korak.putanja = vrednost; }, { kod: true }),
    polje(t("Naslov isečka"), korak.isecakNaslov, (vrednost) => { korak.isecakNaslov = vrednost; }),
    polje(t("Isečak"), korak.isecak, (vrednost) => { korak.isecak = vrednost; }, { visered: true, redovi: 8, kod: true }),
    polje(t("Delić"), korak.delic, (vrednost) => { korak.delic = vrednost; }, { visered: true, redovi: 6, kod: true }),
    polje(t("Original"), korak.original, (vrednost) => { korak.original = vrednost; }, { visered: true, redovi: 8, kod: true }),
  ]);
}

function poljaFigure(korak) {
  const figura = korak.figura;
  const vrsta = figura.vrsta === "linija" ? "linija" : "put";
  const birac = el("div", { class: "segment", role: "group", "aria-label": t("Vrsta figure") }, [
    dugme(t("Put"), () => promeniFiguru(korak, "put"), { pressed: vrsta === "put" }),
    dugme(t("Linija"), () => promeniFiguru(korak, "linija"), { pressed: vrsta === "linija" }),
  ]);
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = Boolean(figura.pokret);
  input.addEventListener("change", () => {
    postaviPokret(korak, input.checked);
    oznaciPrljavo();
    osveziPregled(korak);
  });
  const lista = el("div", { class: "cvorovi" });
  napuniCvorove(lista, korak);
  const pregled = el("div", { class: "figura", id: "pregled-figure" });
  nacrtajFiguru(pregled, korak.figura);
  return el("div", { class: "figura-editor" }, [
    birac,
    el("label", { class: "kvacica" }, [input, t("Pokret")]),
    lista,
    pregled,
  ]);
}

function promeniFiguru(korak, vrsta) {
  if (korak.figura?.vrsta === vrsta) return;
  postaviVrstuFigure(korak, vrsta);
  oznaciPrljavo();
  const omot = document.querySelector("#sadrzaj-koraka");
  if (omot) napuniSadrzaj(omot, korak);
}

function napuniCvorove(lista, korak) {
  lista.replaceChildren();
  if (korak.figura.vrsta === "linija") {
    korak.figura.oznake.forEach((oznaka, indeks) => lista.append(redOznake(lista, korak, indeks)));
    lista.append(dugme(t("Dodaj oznaku"), () => {
      dodajOznaku(korak);
      oznaciPrljavo();
      napuniCvorove(lista, korak);
      osveziPregled(korak);
    }));
    return;
  }
  korak.figura.cvorovi.forEach((cvor, indeks) => lista.append(redCvora(lista, korak, indeks)));
  lista.append(dugme(t("Dodaj čvor"), () => {
    dodajCvor(korak);
    oznaciPrljavo();
    napuniCvorove(lista, korak);
    osveziPregled(korak);
  }));
}

function redCvora(lista, korak, indeks) {
  const cvor = korak.figura.cvorovi[indeks];
  return el("div", { class: "cvor" }, [
    unos("Id", cvor.id, (vrednost) => { cvor.id = vrednost; osveziPregled(korak); }, true),
    unos(t("Natpis"), cvor.natpis, (vrednost) => { cvor.natpis = vrednost; osveziPregled(korak); }),
    el("div", { class: "akcije" }, [
      dugme("↑", () => pomeriStavku(korak.figura.cvorovi, indeks, -1, lista, korak), {
        "aria-label": t("Pomeri čvor gore"),
        disabled: indeks === 0 ? "" : null,
      }),
      dugme("↓", () => pomeriStavku(korak.figura.cvorovi, indeks, 1, lista, korak), {
        "aria-label": t("Pomeri čvor dole"),
        disabled: indeks === korak.figura.cvorovi.length - 1 ? "" : null,
      }),
      dugme(t("Obriši"), () => {
        ukloniCvor(korak, indeks);
        oznaciPrljavo();
        napuniCvorove(lista, korak);
        osveziPregled(korak);
      }, {
        class: "opasno",
        "aria-label": t("Obriši čvor"),
        disabled: korak.figura.cvorovi.length < 2 ? "" : null,
      }),
    ]),
  ]);
}

function redOznake(lista, korak, indeks) {
  const oznaka = korak.figura.oznake[indeks];
  return el("div", { class: "cvor" }, [
    unos(t("Godina"), String(oznaka.godina ?? ""), (vrednost) => { oznaka.godina = vrednost; osveziPregled(korak); }),
    unos(t("Natpis"), oznaka.natpis, (vrednost) => { oznaka.natpis = vrednost; osveziPregled(korak); }),
    el("div", { class: "akcije" }, [
      dugme("↑", () => pomeriStavku(korak.figura.oznake, indeks, -1, lista, korak), {
        "aria-label": t("Pomeri oznaku gore"),
        disabled: indeks === 0 ? "" : null,
      }),
      dugme("↓", () => pomeriStavku(korak.figura.oznake, indeks, 1, lista, korak), {
        "aria-label": t("Pomeri oznaku dole"),
        disabled: indeks === korak.figura.oznake.length - 1 ? "" : null,
      }),
      dugme(t("Obriši"), () => {
        ukloniOznaku(korak, indeks);
        oznaciPrljavo();
        napuniCvorove(lista, korak);
        osveziPregled(korak);
      }, {
        class: "opasno",
        "aria-label": t("Obriši oznaku"),
        disabled: korak.figura.oznake.length < 2 ? "" : null,
      }),
    ]),
  ]);
}

function unos(natpis, vrednost, onInput, kod) {
  const input = document.createElement("input");
  input.type = "text";
  input.value = vrednost ?? "";
  input.placeholder = natpis;
  input.setAttribute("aria-label", natpis);
  input.autocomplete = "off";
  if (kod) input.className = "kod";
  input.addEventListener("input", () => {
    onInput(input.value);
    oznaciPrljavo();
  });
  return input;
}

function pomeriStavku(niz, indeks, smer, lista, korak) {
  const cilj = indeks + smer;
  if (cilj < 0 || cilj >= niz.length) return;
  const [stavkaNiza] = niz.splice(indeks, 1);
  niz.splice(cilj, 0, stavkaNiza);
  oznaciPrljavo();
  napuniCvorove(lista, korak);
  osveziPregled(korak);
}

function osveziPregled(korak) {
  const pregled = document.querySelector("#pregled-figure");
  if (pregled) nacrtajFiguru(pregled, korak.figura);
}

function osveziNatpisTeme(indeks, naslov) {
  const ime = spisak.querySelector(`[data-uloga="tema"][data-indeks="${indeks}"] .ime-tekst`);
  if (ime) ime.textContent = naslov || t("Bez naslova");
  const prikaz = document.querySelector("#naslov-prikaz");
  if (prikaz) prikaz.textContent = naslov || t("Bez naslova");
}

function osveziNatpisKoraka(indeks, naslov) {
  const ime = spisak.querySelector(`[data-uloga="korak"][data-indeks="${indeks}"] .ime-tekst`);
  if (ime) ime.textContent = naslov || t("Bez naslova");
  const prikaz = document.querySelector("#naslov-prikaz");
  if (prikaz) prikaz.textContent = naslov || t("Bez naslova");
}

function niz(vlasnik, poljeIme) {
  if (!Array.isArray(vlasnik[poljeIme])) vlasnik[poljeIme] = [];
  return vlasnik[poljeIme];
}

function izaberi(sledeci) {
  potvrda = null;
  izbor = sledeci;
  nacrtaj();
}

function primeni(sledeci, sledeciIzbor) {
  if (sledeci === kurs) return;
  kurs = sledeci;
  if (sledeciIzbor) izbor = sledeciIzbor;
  potvrda = null;
  oznaciPrljavo();
  nacrtaj();
}

function dodajTemuNaKraj() {
  const sledeci = dodajTemu(kurs);
  fokus = "#naslov-polje";
  primeni(sledeci, { vrsta: "tema", tema: sledeci.teme.length - 1 });
}

function dodajKorakNa(temaIndeks, indeks) {
  const sledeci = dodajKorak(kurs, temaIndeks, indeks);
  const korak = indeks == null ? sledeci.teme[temaIndeks].steps.length - 1 : indeks;
  fokus = "#naslov-polje";
  primeni(sledeci, { vrsta: "korak", tema: temaIndeks, korak });
}

function premesti(vrsta, indeks, smer) {
  if (vrsta === "tema") {
    const sledeci = premestiTemu(kurs, indeks, smer);
    if (sledeci === kurs) return;
    const tema = izbor.vrsta === "kurs" ? 0 : indeksPoslePremestanja(izbor.tema, indeks, smer);
    primeni(sledeci, izbor.vrsta === "kurs" ? izbor : { ...izbor, tema });
    return;
  }
  const sledeci = premestiKorak(kurs, izbor.tema, indeks, smer);
  if (sledeci === kurs) return;
  const korak = izbor.vrsta === "korak" ? indeksPoslePremestanja(izbor.korak, indeks, smer) : izbor.korak;
  primeni(sledeci, { ...izbor, korak });
}

function izborPosleBrisanjaTeme(indeks) {
  if (izbor.vrsta === "kurs") return izbor;
  if (izbor.tema === indeks) return kurs.teme.length > 1 ? { vrsta: "tema", tema: Math.max(0, indeks - 1) } : { vrsta: "kurs" };
  if (izbor.tema > indeks) return { ...izbor, tema: izbor.tema - 1 };
  return izbor;
}

function izborPosleBrisanjaKoraka(temaIndeks, indeks) {
  if (izbor.vrsta !== "korak" || izbor.tema !== temaIndeks) return izbor;
  if (izbor.korak === indeks) return { vrsta: "korak", tema: temaIndeks, korak: Math.max(0, indeks - 1) };
  if (izbor.korak > indeks) return { ...izbor, korak: izbor.korak - 1 };
  return izbor;
}

function preuzmiDatoteku(tekst, ime, tip) {
  const url = URL.createObjectURL(new Blob([tekst], { type: tip }));
  const veza = document.createElement("a");
  veza.href = url;
  veza.download = ime;
  document.body.append(veza);
  veza.click();
  veza.remove();
  URL.revokeObjectURL(url);
}

function preuzmiTekst(tekst) {
  preuzmiDatoteku(tekst, jezik() === "en" ? "kurs.en.json" : "kurs.json", "application/json");
}

async function sacuvaj() {
  const tekst = spremiTekst(kurs);
  if (samoCitanje) {
    preuzmiTekst(tekst);
    postaviPoruku(t("Javni sajt je samo za čitanje. Preuzet je kurs.json."), "greska");
    return;
  }
  const dugmeSacuvaj = document.querySelector("#sacuvaj");
  dugmeSacuvaj.disabled = true;
  try {
    const odgovor = await fetch(jezik() === "en" ? "/api/kurs?lang=en" : "/api/kurs", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: tekst,
    });
    if (!odgovor.ok) {
      const telo = await odgovor.json().catch(() => ({}));
      preuzmiTekst(tekst);
      postaviPoruku(t`Server nije primio dokument. ${porukaOdbijanja(telo, kurs)} Preuzet je kurs.json.`, "greska");
      return;
    }
    prljavo = false;
    localStorage.removeItem(KLJUC);
    document.querySelector("#nacrt").hidden = true;
    osveziZaglavlje();
    postaviPoruku(t("Sačuvano u kurs.json."), "dobro");
  } catch {
    preuzmiTekst(tekst);
    postaviPoruku(t("Server nije dostupan. Preuzet je kurs.json."), "greska");
  } finally {
    dugmeSacuvaj.disabled = false;
  }
}

async function ucitajFajl(fajl) {
  const tekst = await fajl.text();
  const rezultat = procitajTekst(tekst);
  if (!rezultat.ok) {
    postaviPoruku(rezultat.greska, "greska");
    return;
  }
  kurs = rezultat.kurs;
  izbor = kurs.teme.length ? { vrsta: "tema", tema: 0 } : { vrsta: "kurs" };
  document.querySelector("#nacrt").hidden = true;
  oznaciPrljavo();
  nacrtaj();
  postaviPoruku(rezultat.napomena || t`Učitan je ${fajl.name}. Sačuvaj da upišeš kurs.json.`, "dobro");
}

function procitajNacrt() {
  try {
    const tekst = localStorage.getItem(KLJUC);
    if (!tekst) return null;
    const rezultat = procitajTekst(tekst);
    return rezultat.ok ? rezultat.kurs : null;
  } catch {
    return null;
  }
}

function ponudiNacrt(tekstServera) {
  let sacuvan = null;
  try {
    sacuvan = localStorage.getItem(KLJUC);
  } catch {
    return;
  }
  if (!sacuvan || sacuvan === tekstServera || !procitajTekst(sacuvan).ok) {
    if (sacuvan && !procitajTekst(sacuvan).ok) localStorage.removeItem(KLJUC);
    return;
  }
  document.querySelector("#nacrt").hidden = false;
}

async function pokreni() {
  document.querySelector("#fajl").addEventListener("change", (dogadjaj) => {
    const fajl = dogadjaj.target.files && dogadjaj.target.files[0];
    dogadjaj.target.value = "";
    if (fajl) ucitajFajl(fajl);
  });
  document.querySelector("#sacuvaj").addEventListener("click", sacuvaj);
  document.querySelector("#preuzmi").addEventListener("click", () => {
    preuzmiTekst(spremiTekst(kurs));
    postaviPoruku(t("Preuzet je kurs.json."), "dobro");
  });
  document.querySelector("#vrati-nacrt").addEventListener("click", () => {
    const nacrt = procitajNacrt();
    if (!nacrt) return;
    kurs = nacrt;
    izbor = { vrsta: "kurs" };
    prljavo = true;
    document.querySelector("#nacrt").hidden = true;
    nacrtaj();
    postaviPoruku(t("Vraćen je nacrt iz browsera. Sačuvaj da upišeš kurs.json."), "dobro");
  });
  document.querySelector("#odbaci-nacrt").addEventListener("click", () => {
    localStorage.removeItem(KLJUC);
    document.querySelector("#nacrt").hidden = true;
  });
  window.addEventListener("beforeunload", (dogadjaj) => {
    if (!prljavo) return;
    dogadjaj.preventDefault();
    dogadjaj.returnValue = "";
  });
  try {
    const semaOdgovor = await fetch("/kurs.json.schema", { cache: "no-store" });
    if (!semaOdgovor.ok) throw new Error("sema");
    postaviSemuKursa(await semaOdgovor.json());
  } catch {
    kurs = prazanKurs();
    nacrtaj();
    postaviPoruku(t("Šema kursa nije učitana."), "greska");
    return;
  }
  try {
    const odgovor = await fetch(jezik() === "en" ? "/kurs.en.json" : "/kurs.json", { cache: "no-store" });
    if (!odgovor.ok) throw new Error("nema");
    const tekst = await odgovor.text();
    const rezultat = procitajTekst(tekst);
    if (!rezultat.ok) throw new Error(rezultat.greska);
    kurs = rezultat.kurs;
    izbor = kurs.teme.length ? { vrsta: "tema", tema: 0 } : { vrsta: "kurs" };
    nacrtaj();
    postaviPoruku(rezultat.napomena || t("Učitan je kurs.json."), "dobro");
    ponudiNacrt(tekst);
  } catch {
    const nacrt = procitajNacrt();
    if (nacrt) {
      kurs = nacrt;
      prljavo = true;
      postaviPoruku(t("Server nije dostupan. Vraćen je nacrt iz browsera."), "greska");
    } else {
      kurs = prazanKurs();
      postaviPoruku(t("kurs.json nije učitan. Učitaj fajl."), "greska");
    }
    nacrtaj();
  }
}

pokreni();
