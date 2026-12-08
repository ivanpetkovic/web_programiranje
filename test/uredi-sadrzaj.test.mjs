import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  dodajKorakNaKraj,
  dodajPitanje,
  imaParametarUredjivanja,
  napraviIstoriju,
  obrisiKorak,
  obrisiPitanje,
  pomeriKorak,
  postaviDijagram,
  postaviIsecakKoraka,
  postaviSamostalniPrimer,
  premestiPitanje,
  primeniSnapshot,
  ubaciKorak,
  ubaciPitanje,
  izvestajGreske,
  porukaOdbijanja,
  znakStanja,
} from "../site/js/uredi-sadrzaj.js";

test("opozovi i ponovi su ikonice, a Potvrdi ne otvara prozor", () => {
  const main = fs.readFileSync(new URL("../site/js/main.js", import.meta.url), "utf8");
  assert.match(main, /dugmeTrake\("undo-2", t\("Opozovi"\)/);
  assert.match(main, /dugmeTrake\("redo-2", t\("Ponovi"\)/);
  assert.equal(main.includes('textContent = "Opozovi"'), false);
  assert.equal(main.includes('textContent = "Ponovi"'), false);
  assert.equal(main.includes("window.confirm"), false);
});

test("odbijanje kursa kaže gde šema nije prošla i koja je vrednost", () => {
  const dokument = {
    teme: [{}, {}, {
      naslov: "Opseg",
      steps: [...Array(8).fill({ naslov: "Ranije" }), {
        naslov: "Leksičko okruženje",
        blokovi: [...Array(12).fill({}), { id: "k09b18", vrsta: "struktura" }],
        diskusija: [
          { vrsta: "tekst", tekst: "uvod" },
          { vrsta: "pitanje", tekst: "9.2. Zašto?", opcije: [{ key: "A", text: 3 }] },
        ],
      }],
    }],
  };
  const poruka = porukaOdbijanja({
    greska: "dokument nije kurs",
    detalji: [
      "kurs/teme/2/steps/8/blokovi/12/vrsta: vrednost nije dozvoljena.",
      "trajanjeTema se ne slaže sa brojem tema.",
    ],
  }, dokument);
  assert.equal(
    poruka,
    "Tema 3, korak 9, strukturni dijagram: „struktura” nije dozvoljena vrednost za vrsta.\ntrajanjeTema se ne slaže sa brojem tema.",
  );
  assert.equal(poruka.includes("Opseg"), false);
  assert.equal(poruka.includes("gradivo"), false);
  assert.equal(porukaOdbijanja({ greska: "neispravan json" }), "neispravan json");
  assert.equal(porukaOdbijanja({}), "Čuvanje nije uspelo.");
  assert.equal(
    porukaOdbijanja({
      detalji: ["kurs/teme/2/steps/8/diskusija/1/opcije/0/text: očekivan je tekst."],
    }, dokument),
    "Tema 3, korak 9, pitanje (9/1), odgovor A, tekst: očekivan je tekst, a upisano je 3.",
  );
  assert.equal(
    porukaOdbijanja({
      detalji: ["kurs/teme/2/steps/8/diskusija/1/oblik: vrednost nije dozvoljena."],
    }, { teme: [{}, {}, { steps: [...Array(8).fill({}), { diskusija: [{}, { vrsta: "pitanje", tekst: "Bez broja.", oblik: "izbor" }] }] }] }),
    "Tema 3, korak 9, pitanje (9/1): „izbor” nije dozvoljena vrednost za oblik.",
  );
});

test("izveštaj greške nosi zahtev i odgovor, a kratka poruka ostaje odvojena", () => {
  const izvestaj = izvestajGreske({
    poruka: "dokument nije kurs",
    zahtev: {
      method: "PUT",
      url: "/api/kurs",
      headers: { "content-type": "application/json" },
      body: "{\"naslov\":\"Proba\"}",
    },
    odgovor: {
      status: 400,
      statusText: "Bad Request",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: "{\"greska\":\"dokument nije kurs\",\"detalji\":[\"kurs/teme/2/steps/8/blokovi/12/vrsta: vrednost nije dozvoljena.\"]}",
    },
  });
  assert.match(izvestaj, /^dokument nije kurs\n/);
  assert.match(izvestaj, /PUT \/api\/kurs/);
  assert.match(izvestaj, /content-type: application\/json/);
  assert.match(izvestaj, /\{"naslov":"Proba"\}/);
  assert.match(izvestaj, /HTTP 400 Bad Request/);
  assert.match(izvestaj, /"detalji": \[\n\s+"kurs\/teme\/2\/steps\/8\/blokovi\/12\/vrsta: vrednost nije dozvoljena."\n\s+\]/);
  assert.equal(izvestaj.includes("vrednost nije dozvoljena.") && izvestaj.startsWith("dokument nije kurs"), true);
});

test("znak stanja je kvačica, loader ili crveni X", () => {
  assert.deepEqual(znakStanja({ sacuvava: false, greska: "" }), { ikona: "check", natpis: "Sačuvano", vrsta: "sacuvano" });
  assert.equal(znakStanja({ sacuvava: true, greska: "" }).ikona, "loader");
  assert.equal(znakStanja({ sacuvava: false, greska: "dokument nije kurs" }).ikona, "x");
  assert.deepEqual(znakStanja({ sacuvava: false, greska: "", nesacuvano: true }), {
    ikona: "circle-dot",
    natpis: "Nije sačuvano",
    vrsta: "nesacuvano",
  });
  const main = fs.readFileSync(new URL("../site/js/main.js", import.meta.url), "utf8");
  assert.equal(main.includes('textContent = urediSadrzaj.poruka || "kurs.json"'), false);
  assert.match(main, /textContent = t\("Režim uređivanja"\)/);
  assert.equal(main.includes("Potvrdi, opozovi i koraci upisuju kurs.json."), false);
  assert.match(main, /oznaka.textContent = natpis/);
  assert.match(main, /dugmeTrake\("chevron-left", t\("Premesti ulevo"\)/);
  assert.match(main, /dugmeTrake\("chevron-right", t\("Premesti udesno"\)/);
  assert.match(main, /dugme\.title = natpis/);
  assert.match(main, /dugmeTrake\("trash", t\("Obriši korak"\)/);
  assert.match(main, /dugmeTrake\("plus", t\("Dodaj korak"\)/);
  assert.match(main, /dugmeTrake\("list-plus", t\("Ubaci korak"\)/);
  assert.equal(main.includes('dugmeTrake("trash", "Obriši pitanje"'), false);
  assert.match(main, /aria-label", t\("Opcije sekcije"\)/);
  assert.match(main, /stavkaSaIkonom\("pencil", t\("Uredi"\)/);
  assert.match(main, /"Promeni tip"/);
  assert.match(main, /"Ubaci ispred"/);
  assert.match(main, /"Ubaci iza"/);
  assert.match(main, /"Obriši"/);
  assert.equal(main.includes('aria-label", "Opcije pitanja"'), false);
  assert.match(main, /znakStanja\(urediSadrzaj\)/);
});

test("pitanje se pomera gore i dole", () => {
  const korak = { pitalice: [{ pitalica: "A", odgovor: "a" }, { pitalica: "B", odgovor: "b" }, { pitalica: "C", odgovor: "c" }] };
  assert.equal(premestiPitanje(korak, 0, -1), -1);
  assert.equal(premestiPitanje(korak, 2, 1), -1);
  assert.equal(premestiPitanje(korak, 2, -1), 1);
  assert.deepEqual(korak.pitalice.map((pitanje) => pitanje.pitalica), ["A", "C", "B"]);
  assert.equal(korak.pitalica, "A");
  assert.equal(premestiPitanje(korak, 0, 1), 1);
  assert.deepEqual(korak.pitalice.map((pitanje) => pitanje.pitalica), ["C", "A", "B"]);
  assert.equal(korak.pitalica, "C");
});

test("korak se pomera ulevo i udesno", () => {
  const tema = { steps: [{ naslov: "A" }, { naslov: "B" }, { naslov: "C" }] };
  assert.equal(pomeriKorak(tema, 0, -1), -1);
  assert.equal(pomeriKorak(tema, 2, 1), -1);
  assert.equal(pomeriKorak(tema, 0, 1), 1);
  assert.deepEqual(tema.steps.map((korak) => korak.naslov), ["B", "A", "C"]);
  assert.equal(pomeriKorak(tema, 1, -1), 0);
  assert.deepEqual(tema.steps.map((korak) => korak.naslov), ["A", "B", "C"]);
});

test("korak se dodaje na kraj, ubacuje ispred tekućeg i ne briše poslednji", () => {
  const tema = { steps: [{ naslov: "A" }, { naslov: "B" }] };
  assert.equal(dodajKorakNaKraj(tema), 2);
  assert.equal(tema.steps[2].naslov, "Novi korak");
  assert.equal(ubaciKorak(tema, 1), 1);
  assert.deepEqual(tema.steps.map((korak) => korak.naslov), ["A", "Novi korak", "B", "Novi korak"]);
  assert.equal(obrisiKorak(tema, 1), 1);
  assert.equal(tema.steps.length, 3);
  const jedan = { steps: [{ naslov: "A" }] };
  assert.equal(obrisiKorak(jedan, 0), -1);
  assert.equal(jedan.steps.length, 1);
});

test("pitanje sa odgovorom se dodaje, ubacuje i briše", () => {
  const korak = { naslov: "A", pitalica: "Staro?", opcije: [{ key: "A", text: "da", ok: true, why: "" }] };
  assert.equal(dodajPitanje(korak), 1);
  assert.equal(korak.pitalice[1].odgovor, "");
  assert.equal(korak.pitalice[0].pitalica, "Staro?");
  assert.equal(ubaciPitanje(korak, 0), 0);
  assert.equal(korak.pitalica, "");
  assert.equal(korak.opcije, undefined);
  assert.equal(korak.pitalice[1].opcije.length, 1);
  assert.equal(obrisiPitanje(korak, 0), 0);
  assert.equal(korak.pitalica, "Staro?");
  assert.equal(obrisiPitanje(korak, 0), 0);
  assert.equal(obrisiPitanje(korak, 0), 0);
  assert.equal(korak.pitalice, undefined);
  assert.equal(korak.pitalica, undefined);
});

test("edit=true uključuje režim uređivanja", () => {
  assert.equal(imaParametarUredjivanja("?edit=true"), true);
  assert.equal(imaParametarUredjivanja("?edit=false"), false);
  assert.equal(imaParametarUredjivanja(""), false);
});

test("istorija opoziva i ponavlja izmenu dokumenta", () => {
  const dokument = { naslov: "A", teme: [{ naslov: "N1", steps: [{ naslov: "k1" }] }] };
  const istorija = napraviIstoriju(dokument);
  istorija.zabeleziPre();
  dokument.naslov = "B";
  assert.equal(dokument.naslov, "B");
  assert.equal(istorija.korakUnazad(dokument), true);
  assert.equal(dokument.naslov, "A");
  assert.equal(istorija.korakNapred(dokument), true);
  assert.equal(dokument.naslov, "B");
});

test("primeniSnapshot zamenjuje ceo kurs", () => {
  const dokument = { naslov: "Staro", teme: [] };
  primeniSnapshot(dokument, JSON.stringify({ naslov: "Novo", teme: [{ steps: [] }] }));
  assert.equal(dokument.naslov, "Novo");
  assert.equal(dokument.teme.length, 1);
});

test("postaviIsecakKoraka usklađuje delic i original", () => {
  const korak = { isecak: "a", delic: "b", original: "c\n" };
  postaviIsecakKoraka(korak, "novo");
  assert.equal(korak.isecak, "novo");
  assert.equal(korak.delic, "novo");
  assert.equal(korak.original, "novo\n");
});

test("mali eksperiment i dijagram čuvaju jezik i format", () => {
  const korak = {
    samostalniPrimer: { jezik: "js", izolovan: true, tekst: "const a = 1" },
    dijagram: { format: "text", tekst: "A --> B" },
  };
  postaviSamostalniPrimer(korak, "const b = 2");
  postaviDijagram(korak, "A --> C");
  assert.equal(korak.samostalniPrimer.jezik, "js");
  assert.equal(korak.samostalniPrimer.izolovan, true);
  assert.equal(korak.samostalniPrimer.tekst, "const b = 2");
  assert.equal(korak.dijagram.format, "text");
  assert.equal(korak.dijagram.tekst, "A --> C");
  const prazan = {};
  postaviSamostalniPrimer(prazan, "GET /");
  postaviDijagram(prazan, "A --> B");
  assert.deepEqual(prazan.samostalniPrimer, { jezik: "text", izolovan: true, tekst: "GET /" });
  assert.deepEqual(prazan.dijagram, { format: "text", tekst: "A --> B" });
});

test("lekcija otvara olovku na malom eksperimentu i dijagramu", () => {
  const main = fs.readFileSync(new URL("../site/js/main.js", import.meta.url), "utf8");
  assert.match(main, /aria-label", t\("Prevuci sekciju"\)/);
  assert.match(main, /aria-label", t\("Opcije sekcije"\)/);
  assert.match(main, /"Promeni tip"/);
  assert.match(main, /"Ubaci ispred"/);
  assert.match(main, /"Ubaci iza"/);
  assert.match(main, /grip-vertical/);
  assert.match(main, /ellipsis/);
});
