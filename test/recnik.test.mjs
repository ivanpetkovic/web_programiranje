import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { lekcijePojma, pojmoviIzTeksta, poljaPojma, predlozi } from "../site/js/recnik.js";
import { dokument } from "../site/js/lectures.js";

const markdown = fs.readFileSync(new URL("../kursevi/web_programiranje/GLOSSARY.md", import.meta.url), "utf8");
const pojmovi = pojmoviIzTeksta(markdown);

test("rečnik je uz kurs", () => {
  assert.equal(fs.existsSync(new URL("../GLOSSARY.md", import.meta.url)), false);
  assert.equal(fs.existsSync(new URL("../kursevi/web_programiranje/GLOSSARY.md", import.meta.url)), true);
});

test("rečnik nosi nastavni model, a ne rekvizit povezujućeg primera", () => {
  const tema = pojmovi.find((pojam) => pojam.ime === "Tema");
  assert.equal(tema.definicija, "Jedna celina kursa: naslov, ishod i koraci jednog predavanja.");
  assert.equal(tema.izbegava, "Nedelja");
  assert.deepEqual(poljaPojma(tema), {
    ime: "Tema",
    definicija: tema.definicija,
    izbegava: tema.izbegava,
  });
  assert.equal(pojmovi.some((pojam) => pojam.ime === "Jezik kursa" || pojam.ime === "Stanje"), false);
  const rekvizit = [
    "Kontrolna soba",
    "Soba prekidača",
    "Soba mašina",
    "Kutija",
    "Takt",
    "Prekidač",
    "Režim",
    "Priključen",
    "Čitanje",
    "Komanda",
    "Periodično čitanje",
    "Displej sobe mašina",
    "Displej",
    "Sesija",
    "Transakcija",
    "Posmatrač",
    "Operater",
  ];
  const zabranjeno = /kutij|ventilator|kontroln|displej|prekidač|temperatur/i;
  for (const ime of rekvizit) {
    assert.equal(pojmovi.some((pojam) => pojam.ime === ime), false, ime);
  }
  for (const pojam of pojmovi) {
    if (pojam.ime === "CSS model kutije") continue;
    assert.doesNotMatch(`${pojam.ime} ${pojam.definicija} ${pojam.izbegava}`, zabranjeno, pojam.ime);
  }
  const autentifikacija = pojmovi.find((pojam) => pojam.ime === "Autentifikacija");
  const autorizacija = pojmovi.find((pojam) => pojam.ime === "Autorizacija");
  assert.equal(autentifikacija.definicija, "Utvrđen identitet strane koja šalje zahtev.");
  assert.match(autentifikacija.izbegava, /Autorizacija/);
  assert.match(autentifikacija.izbegava, /CORS/);
  assert.equal(
    autorizacija.definicija,
    "Dozvola da predstavljeni identitet izvrši zahtev. Odluka je na serveru, ne na prikazu."
  );
  assert.equal(autorizacija.izbegava, "Autentifikacija.");
  assert.equal(lekcijePojma(dokument, "Autentifikacija").prvi.korak >= 0, true);
  assert.equal(lekcijePojma(dokument, "Autorizacija").prvi.korak >= 0, true);
});

test("dev alati dolaze iz GLOSSARY.md, a alat van browsera nije taj pojam", () => {
  const alati = pojmovi.find((pojam) => pojam.ime === "dev alati");
  assert.match(alati.definicija, /DevTools/);
  assert.match(alati.definicija, /prikaz/);
  assert.match(alati.izbegava, /alati/);
  assert.match(alati.izbegava, /Izmena fajla/);
  const kurs = {
    teme: [
      {
        steps: [
          { tekst: "dev alati menjaju prikaz.", kljucnaIdeja: "", pitalica: "?", isecak: "", opcije: [] },
          { tekst: "Alat van browsera pročita telo.", kljucnaIdeja: "", pitalica: "?", isecak: "", opcije: [] },
        ],
      },
    ],
  };
  assert.deepEqual(lekcijePojma(kurs, "dev alati").pogoci, [{ tema: 1, korak: 0 }]);
  assert.ok(lekcijePojma(dokument, "dev alati").pogoci.length > 0);
});

test("pogodak deli teme i ćuti kad glave nema", () => {
  const kurs = {
    teme: [
      { steps: [{ tekst: "Kontrolna soba stoji.", kljucnaIdeja: "", pitalica: "?", isecak: "", opcije: [] }] },
      { steps: [{ tekst: "nema", kljucnaIdeja: "I ovde je Kontrolna soba.", pitalica: "?", isecak: "", opcije: [] }] },
      { steps: [{ tekst: "Kontrolna sobica nije ista reč.", kljucnaIdeja: "", pitalica: "?", isecak: "", opcije: [] }] },
    ],
  };
  const pogodak = lekcijePojma(kurs, "Kontrolna soba");
  assert.deepEqual(pogodak.teme, [1, 2]);
  assert.deepEqual(pogodak.prvi, { tema: 1, korak: 0 });
  assert.deepEqual(lekcijePojma(kurs, "Operater").teme, []);
  assert.equal(lekcijePojma(kurs, "Operater").prvi, null);
});

test("termini gradiva izbegavaju kalk i javljaju se u kursu", () => {
  const trazi = (ime) => pojmovi.find((pojam) => pojam.ime === ime);
  const blockchain = trazi("blockchain");
  const veza = trazi("veza između krajnjih uređaja");
  const token = trazi("opaque token");
  assert.match(blockchain.izbegava, /Knjiga na lancu/);
  assert.match(blockchain.izbegava, /lanac blokova/);
  assert.match(veza.izbegava, /Žica/);
  assert.match(token.izbegava, /Neprozirni ključ/);
  assert.match(token.definicija, /Server po njemu nađe ulogu/);
  assert.match(trazi("flag day").izbegava, /Dan zastave/);
  assert.match(trazi("cookie").izbegava, /Kolačić/);
  assert.match(trazi("cache").izbegava, /Keš/);
  assert.equal(trazi("push"), undefined);
  assert.equal(
    trazi("komunikacioni put").definicija,
    "Put kojim podaci prolaze od izvornog do odredišnog uređaja kroz računarsku mrežu. Može obuhvatati više rutera i komunikacionih veza. Različiti paketi ne moraju uvek prolaziti istim putem."
  );
  assert.match(dokument.teme[0].problem, /blockchain/);
  assert.equal(trazi("veza od kraja do kraja"), undefined);
  for (const ime of [
    "komutacija kola",
    "komutacija paketa",
    "komunikaciona veza",
    "komunikacioni put",
    "veza između krajnjih uređaja",
    "zajednički mrežni resursi",
  ]) {
    assert.ok(trazi(ime), ime);
    assert.equal(lekcijePojma(dokument, ime).prvi.korak >= 0, true, ime);
  }
  assert.equal(lekcijePojma(dokument, "Žica").teme.length, 0);
  const samoUOdgovoru = {
    teme: [{ steps: [{ tekst: "", kljucnaIdeja: "", pitalice: [{ pitalica: "?", odgovor: "To je veza između krajnjih uređaja." }] }] }],
  };
  assert.deepEqual(lekcijePojma(samoUOdgovoru, "veza između krajnjih uređaja").prvi, { tema: 1, korak: 0 });
});

test("opseg važenja i opseg izvršavanja nose engleske nazive", () => {
  const trazi = (ime) => pojmovi.find((pojam) => pojam.ime === ime);
  const vazenje = trazi("opseg važenja");
  const izvrsavanje = trazi("opseg izvršavanja");
  assert.match(vazenje.definicija, /scope/);
  assert.match(vazenje.izbegava, /Scope of validity/);
  assert.match(izvrsavanje.definicija, /opseg važenja/i);
  assert.match(izvrsavanje.definicija, /execution scope/);
  assert.match(izvrsavanje.izbegava, /Kontekst izvršavanja/);
  assert.match(izvrsavanje.izbegava, /execution context/);
  assert.equal(lekcijePojma(dokument, "opseg važenja").prvi.korak >= 0, true);
  const stek = trazi("stek poziva");
  assert.match(stek.definicija, /call stack/);
  assert.match(stek.izbegava, /Pozivni stek/);
  assert.match(stek.izbegava, /callstack/);
  const opseg = dokument.teme[3].steps[0];
  const kontekst = dokument.teme[3].steps[1];
  const izvori = [...opseg.blokovi, ...kontekst.blokovi].filter((blok) => blok.vrsta === "struktura");
  assert.deepEqual(izvori.map((blok) => blok.naslov), [
    "Leksička okruženja prikazi i pozovi",
    "Stek poziva i leksička okruženja",
    "Opseg važenja i opseg izvršavanja",
  ]);
  assert.match(izvori[0].tekst, /okruženje prikazi/);
  assert.match(izvori[1].tekst, /"lifo": true/);
  assert.match(izvori[1].tekst, /spolja/);
  assert.match(izvori[2].tekst, /Opseg izvršavanja/);
  assert.equal(lekcijePojma(dokument, "stek poziva").prvi.tema, 4);
  assert.equal(lekcijePojma(dokument, "opseg izvršavanja").prvi.tema, 4);
});

test("leksički opseg i leksičko okruženje razlikuju strukturu i primerak", () => {
  const trazi = (ime) => pojmovi.find((pojam) => pojam.ime === ime);
  const opseg = trazi("leksički opseg");
  const okruzenje = trazi("leksičko okruženje");
  assert.match(opseg.definicija, /lexical scope/);
  assert.match(opseg.izbegava, /Leksičko okruženje/);
  assert.match(okruzenje.definicija, /lexical environment/);
  assert.match(okruzenje.izbegava, /Leksički opseg/);
  const blok = dokument.teme[3].steps[0].blokovi.find((stavka) => stavka.id === "k09b13");
  assert.match(blok.tekst, /odnosu klase i objekta/);
  assert.match(blok.tekst, /Leksički opseg je ta struktura u kodu/);
  assert.match(blok.tekst, /Leksičko okruženje je primerak/);
  const pitanje = dokument.teme[3].steps[0].diskusija.find((stavka) => stavka.id === "k09q3");
  assert.match(pitanje.tekst, /Koja je razlika između ta dva\?/);
  assert.match(pitanje.odgovor, /odnosu klase i objekta/);
  assert.match(pitanje.odgovor, /Leksički opseg je ta struktura u kodu/);
  assert.match(pitanje.odgovor, /Leksičko okruženje je primerak/);
  assert.equal(lekcijePojma(dokument, "leksički opseg").prvi.tema, 4);
  assert.equal(lekcijePojma(dokument, "leksičko okruženje").prvi.tema, 4);
});

test("izvršno okruženje nosi engleski naziv i stoji u Node.js času", () => {
  const pojam = pojmovi.find((stavka) => stavka.ime === "izvršno okruženje");
  assert.match(pojam.definicija, /API-jima kojih u jeziku nema/);
  assert.match(pojam.definicija, /runtime environment/);
  assert.match(pojam.izbegava, /JavaScript engine/);
  assert.match(pojam.izbegava, /leksičko okruženje/);
  assert.match(pojam.izbegava, /okruženje izvršavanja/);
  assert.match(pojam.izbegava, /execution environment/);
  const engine = pojmovi.find((stavka) => stavka.ime === "JavaScript engine");
  assert.match(engine.definicija, /Izvršno okruženje dodaje API-je/);
  assert.match(engine.izbegava, /izvršno okruženje/);
  const pogoci = lekcijePojma(dokument, "izvršno okruženje");
  assert.equal(pogoci.prvi.tema, 6);
  assert.equal(pogoci.teme.includes(6), true);
});

test("CSS model kutije je pojam rečnika i stoji u gradivu", () => {
  const pojam = pojmovi.find((stavka) => stavka.ime === "CSS model kutije");
  assert.match(pojam.definicija, /box model/);
  assert.match(pojam.definicija, /padding/);
  assert.match(pojam.izbegava, /Okvir elementa/);
  assert.match(pojam.izbegava, /boks/);
  const pogoci = lekcijePojma(dokument, "CSS model kutije");
  assert.equal(pogoci.prvi.tema, 2);
  assert.equal(pogoci.prvi.korak, 3);
});

test("pitanje koje počinje upitom vraća svoj korak", () => {
  const kurs = {
    teme: [
      {
        steps: [
          { pitalica: "Šta browser učitava?", isecak: "client/", tekst: "", kljucnaIdeja: "", opcije: [] },
          { pitalica: "Drugo pitanje?", isecak: "server/", tekst: "", kljucnaIdeja: "", opcije: [] },
        ],
      },
    ],
  };
  const pitanje = predlozi(kurs, [], "Šta browser").find((stavka) => stavka.vrsta === "pitanje");
  assert.equal(pitanje.tema, 1);
  assert.equal(pitanje.korak, 0);
  assert.equal(pitanje.tekst, "Šta browser učitava?");
  assert.equal(pitanje.oznaka, "(1/1)");
  const saBrojem = {
    teme: [{ steps: [{ diskusija: [{ vrsta: "pitanje", tekst: "2.4. Zašto nam?" }], tekst: "", kljucnaIdeja: "" }] }],
  };
  const skinuto = predlozi(saBrojem, [], "Zašto").find((stavka) => stavka.vrsta === "pitanje");
  assert.equal(skinuto.tekst, "Zašto nam?");
  assert.equal(skinuto.oznaka, "(1/1)");
  const primer = predlozi(kurs, [{ ime: "Kutija", definicija: "Server.", izbegava: "" }], "client").find((stavka) => stavka.vrsta === "primer");
  assert.equal(primer.korak, 0);
  const pojam = predlozi(kurs, [{ ime: "Kutija", definicija: "Server.", izbegava: "Ventilator." }], "Kut").find((stavka) => stavka.vrsta === "pojam");
  assert.equal(pojam.definicija, "Server.");
  assert.equal(pojam.izbegava, "Ventilator.");
  assert.deepEqual(poljaPojma(pojam), { ime: pojam.ime, definicija: pojam.definicija, izbegava: pojam.izbegava });
});
