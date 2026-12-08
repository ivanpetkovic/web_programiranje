import { t } from "./i18n.js";
import { ikonica } from "./ikonice.js";
import { popuniKod } from "./sintaksa.js";
import { novaPitanja } from "./kviz-banka.js";
import { bazen, bezBelih, deloviKvizTeksta, izaberiPitanja, mozeOcena, oceni, sazetakPitanja, opisTema, seOcenjuje, temeSaKvizom, zbir } from "./kviz-logika.js";
import { nacrtajMermaid } from "./mermaid.js";
import { deloviReda } from "./proza.js";

const MAKSIMUMI = [
  { id: "3", maksimum: 3, natpis: "3" },
  { id: "10", maksimum: 10, natpis: "10" },
  { id: "po-temi-1", poTemi: 1, natpis: t("1 po temi") },
  { id: "po-temi-3", poTemi: 3, natpis: t("3 po temi") },
  { id: "sve", natpis: t("Neograničeno") },
];

function el(oznaka, klasa, tekst) {
  const cvor = document.createElement(oznaka);
  if (klasa) cvor.className = klasa;
  if (tekst !== undefined) cvor.textContent = tekst;
  return cvor;
}

function slot(ime) {
  const cvor = el("span", "ikona-slot");
  cvor.dataset.ikona = ime;
  cvor.setAttribute("aria-hidden", "true");
  const znak = ikonica(ime);
  if (znak) cvor.append(znak);
  return cvor;
}

export function napraviKviz(ctx) {
  const dijalog = document.querySelector("#kviz");
  const dugme = document.querySelector("#kviz-dugme");
  const telo = dijalog.querySelector(".kviz-telo");
  const naslov = dijalog.querySelector("#kviz-naslov");
  let povratak = null;
  let stanje = {
    opseg: "tema",
    maksimumId: "10",
    ocenjivanje: true,
  };
  let runda = null;

  function lekcije() {
    return ctx.lekcije();
  }

  function pitanja() {
    return bazen(lekcije(), novaPitanja);
  }

  function pokrivene() {
    return temeSaKvizom(novaPitanja);
  }

  function otvori() {
    povratak = document.activeElement;
    runda = null;
    naslov.textContent = t("Kviz");
    nacrtajPodesavanja();
    if (!dijalog.open) dijalog.showModal();
    dugme?.setAttribute("aria-expanded", "true");
  }

  function zatvori() {
    dijalog.close();
    if (povratak instanceof HTMLElement) povratak.focus();
  }

  dijalog.addEventListener("close", () => dugme?.setAttribute("aria-expanded", "false"));
  dijalog.querySelector(".kviz-zatvori").addEventListener("click", zatvori);

  function nacrtajPodesavanja() {
    const sada = ctx.temaSada();
    const pokriveno = pokrivene();
    const imaTemu = Boolean(sada && pokriveno.includes(sada.tema));
    if (!imaTemu) stanje.opseg = "sve";
    telo.replaceChildren();
    const raspon = pokriveno.length ? opisTema(pokriveno) : t("nijednu temu");
    const uvod = el("p", "kviz-napomena", t`Kviz pokriva teme ${raspon}. Pitanja su iz koraka i nova: zamke, šta kod ispiše, i ispravka koda. Svako pitanje ima odgovor.`);
    telo.append(uvod);

    telo.append(grupaOpsega(sada, imaTemu, pokriveno));
    telo.append(grupa(t("Najviše pitanja"), MAKSIMUMI.map((stavka) => ({
      pritisnuto: stanje.maksimumId === stavka.id,
      natpis: stavka.natpis,
      onClick: () => {
        stanje.maksimumId = stavka.id;
        nacrtajPodesavanja();
      },
    }))));

    const ocenjivanje = el("label", "kviz-ocena");
    const kvacica = document.createElement("input");
    kvacica.type = "checkbox";
    kvacica.checked = ocenjujeSe();
    kvacica.disabled = neograniceno();
    kvacica.addEventListener("change", () => {
      stanje.ocenjivanje = kvacica.checked;
      const napomena = telo.querySelector("[data-kviz-ocena]");
      if (napomena) napomena.textContent = tekstOcene();
    });
    ocenjivanje.append(kvacica, el("span", "", t("Oceni kviz")));
    telo.append(ocenjivanje);
    const napomenaOcene = el("p", "kviz-napomena", tekstOcene());
    napomenaOcene.dataset.kvizOcena = "";
    telo.append(napomenaOcene);

    const kreni = el("button", "kviz-kreni", t("Počni"));
    kreni.type = "button";
    kreni.addEventListener("click", () => pokreni(sada));
    telo.append(kreni);
    telo.querySelector(".kviz-segment button")?.focus();
  }

  function grupaOpsega(sada, imaTemu, pokriveno) {
    const natpisTeme = imaTemu ? t`Ova tema: ${sada.naslov}` : t("Ova tema");
    const omot = grupa(t("Obim"), [
      {
        pritisnuto: stanje.opseg === "tema",
        natpis: natpisTeme,
        onemoguceno: !imaTemu,
        onClick: () => {
          stanje.opseg = "tema";
          nacrtajPodesavanja();
        },
      },
      {
        pritisnuto: stanje.opseg === "sve",
        natpis: t("Celo gradivo sa kvizom"),
        onClick: () => {
          stanje.opseg = "sve";
          nacrtajPodesavanja();
        },
      },
    ]);
    if (!imaTemu) {
      const razlog = sada
        ? t("Ova tema još nema kviz.")
        : t("Uvod nema kviz. Može celo gradivo koje je pokriveno.");
      omot.append(el("p", "kviz-napomena", t`${razlog} Pokrivene teme: ${pokriveno.join(", ")}.`));
    }
    return omot;
  }

  function grupa(natpis, stavke) {
    const omot = el("fieldset", "kviz-grupa");
    omot.append(el("legend", "", natpis));
    const segment = el("div", "kviz-segment");
    segment.setAttribute("role", "group");
    segment.setAttribute("aria-label", natpis);
    for (const stavka of stavke) {
      const dugme = el("button", "", stavka.natpis);
      dugme.type = "button";
      dugme.setAttribute("aria-pressed", String(Boolean(stavka.pritisnuto)));
      if (stavka.onemoguceno) dugme.disabled = true;
      dugme.addEventListener("click", stavka.onClick);
      segment.append(dugme);
    }
    omot.append(segment);
    return omot;
  }

  function neograniceno() {
    return stanje.maksimumId === "sve";
  }

  function parametriIzbora(sada) {
    const stavka = MAKSIMUMI.find((kandidat) => kandidat.id === stanje.maksimumId) || MAKSIMUMI[1];
    return {
      opseg: stanje.opseg,
      tema: sada?.tema,
      maksimum: "maksimum" in stavka ? stavka.maksimum : null,
      poTemi: stavka.poTemi,
      ocenjivanje: stanje.ocenjivanje,
    };
  }

  function ocenjujeSe() {
    return seOcenjuje(parametriIzbora());
  }

  function tekstOcene() {
    if (neograniceno()) {
      return t("Neograničen broj pitanja nema ocenu. Tačan odgovor i objašnjenje vide se čim izabereš opciju.");
    }
    if (!stanje.ocenjivanje) {
      return t("Bez ocene, tačan odgovor i objašnjenje vide se čim izabereš opciju. Otvorena pitanja ulaze u izbor.");
    }
    return t("Ocena važi za ABC pitanja i ispravke koda. Kod se poredi bez belina. Kad je ocena uključena, otvorena pitanja ne ulaze u izbor.");
  }

  function pokreni(sada) {
    const izbor = parametriIzbora(sada);
    const izabrana = izaberiPitanja(pitanja(), izbor);
    if (!izabrana.length) {
      telo.querySelector(".kviz-prazno")?.remove();
      telo.append(el("p", "kviz-prazno", t("Nema pitanja za ovaj izbor.")));
      return;
    }
    runda = {
      pitanja: izabrana,
      indeks: 0,
      odgovori: {},
      otkriveno: new Set(),
      ocenjivanje: seOcenjuje(izbor),
      predato: false,
    };
    nacrtajPitanje();
  }

  function nacrtajPitanje() {
    const pitanje = runda.pitanja[runda.indeks];
    naslov.textContent = runda.ocenjivanje ? t("Kviz") : t("Kviz bez ocene");
    telo.replaceChildren();
    const meta = el("p", "kviz-meta");
    meta.append(`${runda.indeks + 1} / ${runda.pitanja.length}`);
    meta.append(el("span", "", natpisMesta(pitanje)));
    meta.append(el("span", "kviz-bedz", natpisVrste(pitanje.vrsta)));
    if (pitanje.zamka) meta.append(el("span", "kviz-bedz kviz-zamka", t("Zamka")));
    if (!mozeOcena(pitanje)) meta.append(el("span", "kviz-bedz", t("Bez ocene")));
    telo.append(meta);

    telo.append(omotTeksta(pitanje.tekst, pitanje.oznaka));
    if (pitanje.dijagram) telo.append(figuraMermaid(pitanje.dijagram));
    if (pitanje.kod) telo.append(blokKoda(pitanje.kod, pitanje.jezik));

    if (pitanje.vrsta === "izbor") telo.append(prikazIzbora(pitanje));
    else if (pitanje.vrsta === "ispravka") telo.append(prikazIspravke(pitanje));
    else telo.append(el("p", "kviz-napomena", t("Otvoreno pitanje ne ulazi u ocenu. Odgovor iz gradiva može da se otvori.")));

    const otkriveno = runda.otkriveno.has(pitanje.id) || runda.predato;
    if (otkriveno) telo.append(prikazOdgovora(pitanje));
    else if (!runda.ocenjivanje) {
      const otvoriOdgovor = el("button", "kviz-sporedno", t("Prikaži odgovor"));
      otvoriOdgovor.type = "button";
      otvoriOdgovor.addEventListener("click", () => {
        runda.otkriveno.add(pitanje.id);
        nacrtajPitanje();
      });
      telo.append(otvoriOdgovor);
    }

    const navigacija = el("div", "kviz-navigacija");
    const nazad = el("button", "kviz-sporedno", t("Nazad"));
    nazad.type = "button";
    nazad.disabled = runda.indeks === 0;
    nazad.addEventListener("click", () => {
      upamtiTekucuIspravku();
      runda.indeks -= 1;
      nacrtajPitanje();
    });
    const dalje = el("button", "kviz-kreni", runda.indeks === runda.pitanja.length - 1 ? (runda.ocenjivanje ? t("Predaj") : t("Završi")) : t("Dalje"));
    dalje.type = "button";
    dalje.addEventListener("click", () => {
      upamtiTekucuIspravku();
      if (runda.indeks === runda.pitanja.length - 1) nacrtajRezultat();
      else {
        runda.indeks += 1;
        nacrtajPitanje();
      }
    });
    navigacija.append(nazad, dalje);
    telo.append(navigacija);
    nacrtajDijagrame(telo);
    telo.querySelector(".kviz-tekst")?.focus?.();
  }

  function prikazIzbora(pitanje) {
    const mreza = el("div", "opcije-mreza");
    const izabran = runda.odgovori[pitanje.id] || "";
    const otkriveno = runda.otkriveno.has(pitanje.id) || runda.predato;
    for (const opcija of pitanje.opcije || []) {
      const dugme = el("button", "option");
      dugme.type = "button";
      if (opcija.key === izabran) dugme.classList.add("izabrano");
      if (otkriveno && opcija.ok) dugme.classList.add("holds");
      if (otkriveno && opcija.key === izabran && !opcija.ok) dugme.classList.add("kviz-promaseno");
      const znak = ikonica(otkriveno && opcija.ok ? "check-circle" : opcija.key === izabran ? "circle-dot" : "circle");
      if (znak) dugme.append(znak);
      const natpis = el("span");
      natpis.append(document.createTextNode(`${opcija.key}. `));
      dodajDelove(natpis, opcija.text);
      dugme.append(natpis);
      if (otkriveno && opcija.why) {
        const zasto = el("p", "why");
        dodajDelove(zasto, opcija.why);
        dugme.append(zasto);
      }
      dugme.addEventListener("click", () => {
        if (runda.predato) return;
        runda.odgovori[pitanje.id] = opcija.key;
        if (!runda.ocenjivanje) runda.otkriveno.add(pitanje.id);
        nacrtajPitanje();
      });
      mreza.append(dugme);
    }
    return mreza;
  }

  function prikazIspravke(pitanje) {
    const omot = el("div", "kviz-ispravka");
    const polje = document.createElement("textarea");
    polje.className = "kviz-polje";
    polje.spellcheck = false;
    polje.rows = 8;
    polje.setAttribute("aria-label", t("Ispravljen kod"));
    polje.value = runda.odgovori[pitanje.id] ?? pitanje.polazno ?? "";
    if (runda.predato) polje.readOnly = true;
    const upisi = () => {
      runda.odgovori[pitanje.id] = polje.value;
    };
    polje.addEventListener("input", upisi);
    polje.addEventListener("change", upisi);
    omot.append(el("p", "kviz-napomena", t("Ispravi kod. Pri oceni beline se odbacuju: razmaci, tabovi i novi redovi.")));
    omot.append(polje);
    return omot;
  }

  function redOdgovora(klasa, uvod, tekst) {
    const red = el("p", klasa);
    const jak = document.createElement("strong");
    jak.textContent = uvod;
    red.append(jak);
    dodajDelove(red, tekst);
    return red;
  }

  function cvoroviResenja(pitanje, { saTvojim = false } = {}) {
    const cvorovi = [];
    if (pitanje.vrsta === "izbor") {
      const uneto = String(runda.odgovori[pitanje.id] ?? "");
      const izabrana = (pitanje.opcije || []).find((opcija) => opcija.key === uneto);
      if (saTvojim && !izabrana?.ok) {
        cvorovi.push(izabrana
          ? redOdgovora("kviz-tvoj", t`Tvoj odgovor: ${izabrana.key}. `, izabrana.text)
          : el("p", "kviz-tvoj", t("Nisi izabrao odgovor.")));
      }
      for (const tacna of (pitanje.opcije || []).filter((opcija) => opcija.ok)) {
        cvorovi.push(redOdgovora("kviz-tacan", t`Tačan odgovor: ${tacna.key}. `, tacna.text));
      }
    } else if (pitanje.vrsta === "ispravka") {
      const uneto = typeof runda.odgovori[pitanje.id] === "string" ? runda.odgovori[pitanje.id] : "";
      const poklapa = bezBelih(uneto).length > 0 && bezBelih(uneto) === bezBelih(pitanje.resenje);
      if (saTvojim && !poklapa) {
        if (bezBelih(uneto)) {
          cvorovi.push(el("p", "meta", t("Tvoj kod")));
          cvorovi.push(blokKoda(uneto, pitanje.jezik));
        } else cvorovi.push(el("p", "kviz-tvoj", t("Nisi uneo ispravku.")));
      }
      cvorovi.push(el("p", "meta", t("Rešenje")));
      cvorovi.push(blokKoda(pitanje.resenje || "", pitanje.jezik));
    } else if (pitanje.odgovor) {
      cvorovi.push(el("p", "meta", t("Odgovor iz gradiva")));
      cvorovi.push(prozaBlok(pitanje.odgovor));
    }
    if (pitanje.analiza) {
      cvorovi.push(el("p", "meta", t("Obrazloženje")));
      cvorovi.push(prozaBlok(pitanje.analiza));
    }
    return cvorovi;
  }

  function prikazOdgovora(pitanje) {
    const ocena = oceni(pitanje, runda.odgovori[pitanje.id]);
    const okvir = el("div", "kviz-odgovor");
    if (ocena.ocenjivo) {
      okvir.append(el("p", ocena.tacno ? "kviz-tacno" : "kviz-netacno", ocena.tacno ? t("Tačno.") : t("Nije tačno.")));
    }
    const cvorovi = cvoroviResenja(pitanje);
    if (cvorovi.length) okvir.append(...cvorovi);
    return okvir;
  }

  function prikazResenja(pitanje) {
    const cvorovi = cvoroviResenja(pitanje, { saTvojim: true });
    if (!cvorovi.length) return null;
    const okvir = el("div", "kviz-resenje");
    okvir.append(...cvorovi);
    return okvir;
  }

  function upamtiTekucuIspravku() {
    if (!runda || runda.predato) return;
    const pitanje = runda.pitanja[runda.indeks];
    const polje = telo.querySelector("textarea.kviz-polje");
    if (!polje || pitanje?.vrsta !== "ispravka") return;
    runda.odgovori[pitanje.id] = polje.value;
  }

  function nacrtajRezultat() {
    upamtiTekucuIspravku();
    runda.predato = true;
    const zbirno = zbir(runda.pitanja, runda.odgovori);
    naslov.textContent = runda.ocenjivanje ? t("Rezultat") : t("Pregled");
    telo.replaceChildren();
    if (runda.ocenjivanje) {
      const ocena = el("p", "kviz-skor", t`${zbirno.tacnih} od ${zbirno.ocenjivih}`);
      ocena.setAttribute("role", "status");
      telo.append(ocena);
      telo.append(el("p", "kviz-napomena", t("U zbir ulaze samo ABC pitanja i ispravke koda.")));
    } else {
      telo.append(el("p", "kviz-napomena", t("Kviz nije ocenjen. Ispod je pregled odgovora.")));
    }
    const spisak = el("ol", "kviz-spisak");
    runda.pitanja.forEach((pitanje, indeks) => {
      const stavka = el("li", "kviz-stavka");
      const ocena = zbirno.stavke[indeks];
      if (!ocena.ocenjivo) stavka.classList.add("bez-ocene");
      else stavka.classList.add(ocena.tacno ? "tacno" : "netacno");
      const glava = el("button", "kviz-stavka-dugme");
      if (pitanje.oznaka) glava.append(document.createTextNode(`${pitanje.oznaka} `));
      dodajDelove(glava, sazetakPitanja(pitanje.tekst));
      glava.type = "button";
      glava.addEventListener("click", () => {
        runda.indeks = indeks;
        runda.otkriveno.add(pitanje.id);
        nacrtajPitanje();
      });
      stavka.append(glava);
      if (ocena.ocenjivo) stavka.append(el("p", "meta", ocena.tacno ? t("Tačno") : t("Nije tačno")));
      else stavka.append(el("p", "meta", t("Bez ocene")));
      const resenje = prikazResenja(pitanje);
      if (resenje) stavka.append(resenje);
      spisak.append(stavka);
    });
    telo.append(spisak);
    const navigacija = el("div", "kviz-navigacija");
    const ponovo = el("button", "kviz-kreni", t("Novi izbor"));
    ponovo.type = "button";
    ponovo.addEventListener("click", () => {
      runda = null;
      naslov.textContent = t("Kviz");
      nacrtajPodesavanja();
    });
    const kraj = el("button", "kviz-sporedno", t("Zatvori"));
    kraj.type = "button";
    kraj.addEventListener("click", zatvori);
    navigacija.append(ponovo, kraj);
    telo.append(navigacija);
  }

  function natpisMesta(pitanje) {
    const lekcija = lekcije().find((stavka) => stavka.n === pitanje.tema);
    const korak = lekcija?.steps?.[pitanje.korak];
    const ime = korak?.naslov ? ` · ${korak.naslov}` : "";
    return t`Tema ${pitanje.tema}, korak ${pitanje.korak + 1}${ime}`;
  }

  function natpisVrste(vrsta) {
    if (vrsta === "ispravka") return t("Ispravka koda");
    if (vrsta === "tekst") return "Iz gradiva";
    return t("Izbor");
  }

  function dodajDelove(cvor, tekst) {
    for (const deo of deloviReda(tekst)) {
      if (deo.kod) {
        const kod = document.createElement("code");
        kod.textContent = deo.tekst;
        cvor.append(kod);
      } else if (deo.jako) {
        const jako = document.createElement("strong");
        jako.textContent = deo.tekst;
        cvor.append(jako);
      } else if (deo.tekst) cvor.append(document.createTextNode(deo.tekst));
    }
  }

  function blokoviTeksta(tekst, naslov) {
    const cvorovi = [];
    let prvaProza = true;
    for (const deo of deloviKvizTeksta(tekst)) {
      if (deo.vrsta === "kod") {
        cvorovi.push(blokKoda(deo.tekst, deo.jezik));
        continue;
      }
      if (deo.vrsta === "mermaid") {
        cvorovi.push(figuraMermaid(deo.tekst));
        continue;
      }
      const pasusi = deo.tekst.split(/\n{2,}/).map((pasus) => pasus.trim()).filter(Boolean);
      for (const pasus of pasusi) {
        const cvor = document.createElement(naslov && prvaProza ? "h3" : "p");
        prvaProza = false;
        if (cvor.tagName === "P") cvor.className = "kviz-nastavak";
        dodajDelove(cvor, pasus.replace(/\n+/g, " "));
        cvorovi.push(cvor);
      }
    }
    return cvorovi;
  }

  function omotTeksta(tekst, oznaka = "") {
    const omot = el("div", "kviz-tekst");
    omot.tabIndex = -1;
    const cvorovi = blokoviTeksta(tekst, true);
    if (oznaka && cvorovi[0]) {
      const broj = document.createElement("span");
      broj.className = "pitanje-broj";
      broj.textContent = oznaka;
      cvorovi[0].prepend(broj, document.createTextNode(" "));
    }
    if (cvorovi.length) omot.append(...cvorovi);
    return omot;
  }

  function prozaBlok(tekst) {
    const omot = el("div", "kviz-proza");
    const cvorovi = blokoviTeksta(tekst, false);
    if (cvorovi.length) omot.append(...cvorovi);
    return omot;
  }

  function figuraMermaid(izvor) {
    const figura = el("div", "kviz-dijagram figura figura-mermaid");
    figura.dataset.izvor = izvor;
    return figura;
  }

  function nacrtajDijagrame(koren) {
    for (const figura of koren.querySelectorAll(".figura-mermaid")) {
      void nacrtajMermaid(figura, figura.dataset.izvor || "");
    }
  }

  function blokKoda(tekst, jezik = "") {
    const pre = el("pre", "kviz-kod");
    const code = document.createElement("code");
    popuniKod(code, tekst, jezik);
    pre.append(code);
    return pre;
  }

  document.querySelector("#kviz-dugme")?.addEventListener("click", otvori);
  return { otvori };
}
