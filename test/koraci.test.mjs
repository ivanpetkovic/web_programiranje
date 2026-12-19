import assert from "node:assert/strict";
import test from "node:test";
import { dokument, lectures, mapirajKorak, preduslovCasa } from "../site/js/lectures.js";

test("original je polje koraka, inače delić", () => {
  const bez = mapirajKorak({ delic: "samo delić", tekst: "", kljucnaIdeja: "", isecak: "" });
  assert.equal(bez.original, "samo delić");
  const sa = mapirajKorak({ delic: "delić", original: "ceo fajl", tekst: "", kljucnaIdeja: "", isecak: "" });
  assert.equal(sa.original, "ceo fajl");
});

function tekst(korak) {
  return [korak.naslov, korak.primer, korak.kod, korak.pitalica, korak.objasnjenje, korak.delic, korak.putanja].join("\n");
}

test("uvod stoji pre tema i nije tema", () => {
  assert.equal(dokument.teme.length, 12);
  assert.equal(dokument.teme.some((tema) => tema.naslov === "Uvod"), false);
  assert.match(dokument.uvod.cilj, /Kontrolne sobe/);
  assert.ok(dokument.uvod.ocekivanje.length >= 3);
  assert.deepEqual(
    dokument.uvod.osnov.map((izvor) => izvor.naziv),
    ["Stanford CS193X", "Stanford CS142", "MIT web.lab"],
  );
  assert.match(dokument.uvod.napomenaOsnova, /tempo/);
});

test("Počeci uopštava web, pa priča LO i zašto to nije web", () => {
  const lo = dokument.teme[0].steps[0];
  assert.equal(lo.naslov, "Počeci");
  assert.match(lo.prica, /Šta čini web/);
  assert.match(lo.prica, /sat vremena kasnije/);
  assert.match(lo.prica, /informacija pošalje na udaljeni računar/);
  assert.match(lo.tekst, /Komunikacioni put je put kojim podaci prolaze od izvornog do odredišnog uređaja/);
  assert.match(lo.tekst, /više rutera i komunikacionih veza/);
  assert.match(lo.tekst, /Različiti paketi ne moraju uvek prolaziti istim putem/);
  assert.match(lo.tekst, /dokument mora da ima lokaciju/);
  assert.match(lo.tekst, /ne otvara udaljeni računar/);
  assert.match(lo.tekst, /To još nije web/);
  assert.equal(lo.tekst.includes("otvara tuđi"), false);
  assert.match(lo.pitalice[0].odgovor, /dokumenti na drugom računaru/);
  assert.match(lo.pitalice[1].odgovor, /Udaljeni računar se ne otvara/);
  assert.match(lo.pitalice[1].odgovor, /Dokument mora da ima lokaciju/);
  assert.deepEqual(
    lo.pitalice.map((p) => p.pitalica),
    [
      "Šta čini web, i kako smo do njega došli?",
      "Zašto prijava LO još nije web?",
    ],
  );
  assert.equal(lo.pitalice.every((p) => !p.opcije && p.odgovor), true);
  assert.equal("opcije" in lo, false);
});

test("Paket na Diskusiji ima priču i retorička pitanja", () => {
  const paket = dokument.teme[0].steps[1];
  assert.equal(paket.naslov, "Paket");
  assert.match(paket.prica, /poseban komunikacioni put samo za ta dva računara/);
  assert.match(paket.prica, /komutacija paketa/);
  assert.match(paket.prica, /ARPANET/);
  assert.match(paket.tekst, /komutacija kola/);
  assert.match(paket.tekst, /Zajednički mrežni resursi/);
  assert.match(paket.tekst, /komunikaciona veza/);
  assert.match(paket.tekst, /Komunikacioni put može obuhvatati više rutera i komunikacionih veza/);
  assert.match(paket.tekst, /Različiti paketi ne moraju uvek prolaziti istim putem/);
  assert.match(paket.tekst, /kako primalac razume sadržaj poruke/);
  assert.equal(paket.tekst.includes("veza od kraja do kraja"), false);
  assert.equal(paket.tekst.includes("Internet Protocol"), false);
  assert.match(paket.tekst, /ne obezbeđuje da će svi delovi stići/);
  assert.match(paket.kljucnaIdeja, /nije rana verzija samog HTTP-a/);
  assert.match(paket.pitalice[0].odgovor, /tokom tih pauza ostajao zauzet/);
  assert.match(paket.pitalice[1].odgovor, /dodatna pravila komunikacije — protokoli/);
  assert.match(paket.pitalice[2].odgovor, /nije rana verzija samog HTTP-a/);
  assert.deepEqual(
    paket.pitalice.map((p) => p.pitalica),
    [
      "Zašto deliti poruku na pakete, umesto rezervisati komunikacioni put?",
      "Šta se dešava ako se neka komunikaciona veza prekine tokom prenosa?",
      "Kako nas ovo vodi ka HTTP-u?",
    ],
  );
  assert.equal(paket.pitalice.every((p) => !p.opcije && p.odgovor), true);
  assert.equal("opcije" in paket, false);
});

test("Kako podaci stižu razdvaja adresu, redosled i gubitak", () => {
  const korak = dokument.teme[0].steps[2];
  assert.equal(korak.naslov, "Kako podaci stižu do odredišta?");
  assert.match(korak.prica, /IP obezbeđuje adresiranje i prosleđivanje paketa/);
  assert.match(korak.tekst, /tabele rutiranja/);
  assert.match(korak.tekst, /ne garantuje da će paket zaista stići/);
  assert.match(korak.tekst, /TCP numeriše bajtove/);
  assert.match(korak.tekst, /niz zasebnih poruka/);
  assert.match(korak.tekst, /potvrde prijema/);
  assert.match(korak.tekst, /veza može biti prekinuta/);
  assert.match(korak.tekst, /kako server zna šta oni znače/);
  assert.equal(korak.tekst.includes("komutacija kola"), false);
  assert.equal(korak.tekst.includes("404 Not Found"), false);
  assert.equal(korak.tekst.includes("HTTPS"), false);
  assert.equal(korak.tekst.includes("Metode, statusi i zaglavlja"), false);
  assert.match(korak.tekst, /Internet Protocol/);
  assert.match(korak.kljucnaIdeja, /HTTP kaže šta zahtev i odgovor znače/);
  assert.match(korak.tekst, /1000–1999/);
  assert.match(korak.tekst, /duplikate/);
  assert.equal(korak.pitalice.length, 5);
  assert.equal(korak.pitalica, korak.pitalice[0].pitalica);
  assert.deepEqual(
    korak.pitalice.map((p) => p.pitalica),
    [
      "Šta nam još nedostaje da bismo otvorili web stranicu?",
      "Šta je IP u nazivu TCP/IP?",
      "Ako IP može da izgubi paket, kako ipak dobijamo potpun dokument?",
      "Ako TCP pouzdano prenosi podatke, zašto nam je potreban HTTP?",
      "Šta onda čini web?",
    ],
  );
  assert.match(korak.pitalice[0].odgovor, /IP obezbeđuje adresiranje/);
  assert.match(korak.pitalice[0].odgovor, /HTTP definiše značenje zahteva i odgovora/);
  assert.match(korak.pitalice[1].odgovor, /Internet Protocol/);
  assert.match(korak.pitalice[1].odgovor, /tabele rutiranja/);
  assert.match(korak.pitalice[1].odgovor, /IP ne garantuje da će paket stići/);
  assert.match(korak.pitalice[2].odgovor, /redne brojeve, potvrde prijema i ponovno slanje/);
  assert.match(korak.pitalice[2].odgovor, /duplikate/);
  assert.match(korak.pitalice[2].odgovor, /veza između krajnjih uređaja/);
  assert.match(korak.pitalice[2].odgovor, /Nije rezervisan komunikacioni put/);
  assert.match(korak.pitalice[3].odgovor, /Pouzdan prenos ne objašnjava značenje podataka/);
  assert.match(korak.pitalice[3].odgovor, /definiše šta zahtev i odgovor znače/);
  assert.match(korak.pitalice[4].odgovor, /URL/);
  assert.equal(korak.pitalice.every((p) => !p.opcije && p.odgovor), true);
  assert.equal("opcije" in korak, false);
});

test("korak posle dolaska podataka gleda kasni deo, ne ponavlja slojeve", () => {
  const koraci = dokument.teme[0].steps;
  assert.equal(koraci.some((korak) => korak.naslov === "Paket ili rezervisana veza"), false);
  const pre = koraci[2];
  const korak = koraci[3];
  assert.equal(korak.naslov, "TCP i UDP");
  assert.match(pre.pitalice[2].odgovor, /kad jedan deo zakasni, sledi/);
  assert.match(korak.prica, /zakasni/);
  assert.match(korak.tekst, /zakasnelim podacima/);
  assert.match(korak.tekst, /dok se praznina ne popuni/);
  for (const sloj of ["tabele rutiranja", "Internet Protocol", "odredišnu IP adresu", "TCP numeriše bajtove"]) {
    assert.equal(korak.tekst.includes(sloj), false, sloj);
  }
  assert.match(korak.kljucnaIdeja, /TCP čuva svaki bajt dokumenta/);
});

test("HTTP korak drži dve pitalice na Diskusiji", () => {
  const korak = dokument.teme[0].steps.find((stavka) => stavka.naslov === "HTTP: Od pouzdanog prenosa do Weba");
  assert.equal(korak.pitalica, korak.pitalice[0].pitalica);
  assert.deepEqual(
    korak.pitalice.map((p) => p.pitalica),
    [
      "Ako TCP pouzdano prenosi podatke, zašto nam je potreban još jedan protokol?",
      "Da li je HTTP dovoljan da bismo imali Web?",
    ],
  );
  assert.equal(korak.pitalice.every((p) => !p.opcije && p.odgovor), true);
  assert.match(korak.pitalice[0].odgovor, /ne određuje njihovo značenje/);
  assert.match(korak.pitalice[0].odgovor, /HTTP definiše strukturu zahteva i odgovora/);
  assert.match(korak.pitalice[1].odgovor, /^Ne\./);
  assert.match(korak.pitalice[1].odgovor, /URL identifikuje resurs/);
  assert.match(korak.pitalice[1].odgovor, /Reprezentacija/);
});

test("TCP i UDP poredi zakasneli kadar sa bajtom dokumenta", () => {
  const korak = dokument.teme[0].steps.find((korak) => korak.naslov === "TCP i UDP");
  assert.equal(korak.naslov, "TCP i UDP");
  assert.match(korak.prica, /Kadar filma zakasni/);
  assert.match(korak.prica, /ne čekaju/);
  assert.match(korak.tekst, /bez ugrađene garancije/);
  assert.match(korak.tekst, /HTTP\/3 koristi QUIC/);
  assert.equal(korak.tekst.includes("ventilator"), false);
  assert.equal(korak.tekst.includes("Šta radimo sa zakasnelim kadrom?"), false);
  assert.match(korak.kljucnaIdeja, /UDP ne garantuje isporuku/);
  assert.equal(korak.figura.cvorovi.map((cvor) => cvor.natpis).join(","), "Bajt,TCP,UDP");
  assert.deepEqual(
    korak.pitalice.map((p) => p.pitalica),
    [
      "Šta radimo sa zakasnelim kadrom?",
      "Zašto kadar sme da se odbaci, a bajt dokumenta ne?",
    ],
  );
  assert.match(korak.pitalice[0].odgovor, /Kadar sme da se odbaci/);
  assert.match(korak.pitalice[0].odgovor, /sam UDP i dalje nema tu pouzdanost/);
  assert.match(korak.pitalice[1].odgovor, /više nije ovaj trenutak/);
  assert.match(korak.tekst, /Aplikacija sama odlučuje kako će postupiti sa izgubljenim ili zakasnelim podacima/);
  assert.match(korak.tekst, /HTTP\/3 koristi QUIC preko UDP-a/);
  assert.match(korak.tekst, /QUIC sam obezbeđuje pouzdan i uređen prenos/);
  assert.equal(korak.pitalice.every((p) => !p.opcije && p.odgovor), true);
  assert.equal("opcije" in korak, false);
});

test("dvanaest časova ima naslov i 7 do 22 koraka", () => {
  assert.equal(lectures.length, 12);
  const naslovi = [
    "Zašto Web postoji: zahtevi i protokoli",
    "Browser: HTML, CSS i prikaz",
    "JavaScript: vrednosti, objekti i funkcije",
    "JavaScript: leksičko okruženje, prototip i modul",
    "DOM, događaji i prikaz stanja",
    "Node.js, HTTP server i Web API",
    "Asinhronost: event loop, async/await i neuspeh",
    "Bezbednost: sesije, CORS i CSRF",
    "API komande, validacija i idempotentnost",
    "PostgreSQL, transakcije i Docker",
    "Svežina podataka, periodično čitanje i push",
    "Ceo sistem, dijagnostika i LLM",
  ];
  lectures.forEach((cas, i) => {
    assert.equal(cas.n, i + 1);
    assert.equal(cas.title, naslovi[i]);
    assert.ok(cas.steps.length >= 7 && cas.steps.length <= 22, `čas ${cas.n}: ${cas.steps.length}`);
    for (const korak of cas.steps) {
      assert.ok(korak.primer);
      assert.ok(korak.objasnjenje);
      const diskusijaPrazna = Array.isArray(korak.diskusija) && korak.diskusija.length === 0;
      if (!diskusijaPrazna) assert.ok(korak.pitalica);
      if (korak.opcije.length) {
        assert.ok(korak.opcije.length >= 2);
        assert.equal(korak.opcije.filter((opcija) => opcija.ok).length, 1);
      }
      if (!korak.putanja) {
        assert.equal(korak.delic, undefined);
        continue;
      }
      assert.ok(korak.putanja.includes("/"));
      assert.equal(typeof korak.delic, "string");
      assert.ok(korak.delic);
    }
  });
});

function proveriKorakeJezika(tema, cas, ocekivano) {
  assert.equal(tema.steps.length, ocekivano.length);
  tema.steps.forEach((korak, i) => {
    const pitanja = korak.diskusija.filter((blok) => blok.vrsta === "pitanje");
    assert.equal(pitanja.length, ocekivano[i], korak.naslov);
    assert.equal(pitanja.some((blok) => Object.hasOwn(blok, "minuta")), false, korak.naslov);
    assert.equal(korak.pitalice.length, pitanja.length);
    for (const blok of pitanja) {
      assert.ok(blok.dodatno, blok.id);
      assert.ok(blok.dodatniOdgovor, blok.id);
      if (blok.oblik === "izbor") assert.equal(blok.opcije.filter((opcija) => opcija.ok).length, 1);
      else assert.ok(blok.odgovor, blok.id);
    }
    assert.match(korak.putanja, /^client\/lekcije\/\d{2}-/);
    assert.match(korak.delic, new RegExp(`^// ${korak.naslov}`));
    assert.equal(korak.blokovi.some((blok) => blok.vrsta === "highlight" && blok.uloga === "kljucna"), true);
    assert.equal(korak.blokovi.some((blok) => blok.vrsta === "kod"), true);
    assert.equal(cas.steps[i].putanja, korak.putanja);
    assert.equal(cas.steps[i].delic, korak.delic);
  });
}

test("tema vrednosti ima osam koraka, diskusiju po koraku i fajl po koraku", () => {
  const tema = dokument.teme[2];
  const cas = lectures[2];
  assert.equal(tema.naslov, "JavaScript: vrednosti, objekti i funkcije");
  assert.equal(tema.steps.reduce((zbir, korak) => zbir + korak.minuta, 0), 32);
  assert.match(tema.izlaz, /okruženju/);
  assert.deepEqual(tema.steps.map((korak) => korak.naslov), [
    "Šta je JavaScript i kako se izvršava?",
    "Vrednosti, tipovi podataka i promenljive",
    "Objekti, svojstva, reference i mutacija",
    "Izrazi, operatori i poređenja",
    "Kontrola toka programa",
    "Funkcije kao vrednosti",
    "Nizovi i obrada kolekcija",
    "Destrukturiranje i savremena sintaksa",
  ]);
  proveriKorakeJezika(tema, cas, [3, 3, 4, 4, 3, 7, 5, 3]);
  assert.match(tema.steps[1].delic, /\/\/ const x = 5;/);
  assert.match(tema.steps[5].tekst, /### Funkcije višeg reda/);
  assert.match(tema.steps[5].tekst, /Callback je funkcija koja se prosleđuje/);
  assert.match(tema.steps[5].delic, /function napraviMnozenje/);
  assert.match(tema.steps[6].tekst, /map\(\)/);
  assert.match(tema.steps[6].tekst, /funkcija višeg reda/);
  assert.match(tema.steps[6].delic, /brojevi\.map/);
});

test("tema okruženja počinje od opsega i završava modulima", () => {
  const tema = dokument.teme[3];
  const cas = lectures[3];
  assert.equal(tema.naslov, "JavaScript: leksičko okruženje, prototip i modul");
  assert.equal(tema.preduslov, lectures[2].outcome);
  assert.equal(tema.steps.reduce((zbir, korak) => zbir + korak.minuta, 0), 23);
  assert.match(tema.izlaz, /modul/);
  assert.deepEqual(tema.steps.map((korak) => korak.naslov), [
    "Opseg važenja i leksičko okruženje",
    "Execution context, call stack i hoisting",
    "Closure: kako funkcija zadržava pristup svom okruženju",
    "Metode objekata i this",
    "Prototipi, prototipski lanac i klase",
    "Greške, izuzeci i debagovanje",
    "Moduli i priprema za Web",
  ]);
  proveriKorakeJezika(tema, cas, [5, 5, 3, 3, 4, 3, 4]);
  assert.match(tema.steps[6].delic, /export function saberi/);
  assert.equal(tema.steps[6].delic.includes("JSON.parse"), false);
  assert.match(tema.steps[6].delic, /\/\/ import \{ saberi, PI \}/);
  const moduli = tema.steps[6].blokovi.find((blok) => blok.naslov === "main.js");
  assert.match(moduli.tekst, /import \{ saberi, PI \}/);
});

test("tema DOM prati revidovano gradivo od stabla do dijagnostike", () => {
  const tema = dokument.teme[4];
  assert.equal(tema.naslov, "DOM, događaji i prikaz stanja");
  assert.equal(tema.preduslov, lectures[3].outcome);
  assert.equal(dokument.teme[5].preduslov, tema.ishod);
  assert.equal(tema.steps.reduce((zbir, korak) => zbir + korak.minuta, 0), 54);
  assert.match(tema.izlaz, /DOM/);
  assert.match(tema.rezerva.options.find((opcija) => opcija.ok).text, /Funkcija čeka klik/);
  assert.deepEqual(tema.steps.map((korak) => korak.naslov), [
    "Šta je DOM i zašto postoji?",
    "Pronalaženje elemenata",
    "Čitanje i menjanje sadržaja",
    "CSS klase i vizuelna stanja",
    "Kreiranje, premeštanje i uklanjanje elemenata",
    "Događaji: registracija, propagacija i delegiranje",
    "Formulari, unos i podrazumevane radnje",
    "Stanje, render i jednosmeran tok",
    "Prikaz kolekcija i izvedenih vrednosti",
    "Čuvanje i obnavljanje stanja",
    "Semantika, pristupačnost i tastatura",
    "Dijagnostika",
  ]);
  tema.steps.forEach((korak) => {
    const pitanja = korak.diskusija.filter((blok) => blok.vrsta === "pitanje");
    assert.ok(pitanja.length >= 3 && pitanja.length <= 7, `${korak.naslov}: ${pitanja.length}`);
    assert.equal(pitanja.some((blok) => Object.hasOwn(blok, "minuta")), false, korak.naslov);
    assert.equal(korak.pitalice.length, pitanja.length);
    pitanja.forEach((blok, i) => {
      assert.equal(blok.oblik, "tekst", blok.id);
      assert.equal(/^\d+(?:\.\d+)+\./.test(blok.tekst), false, blok.id);
      assert.ok(blok.odgovor.trim(), blok.id);
      assert.equal(korak.pitalice[i].odgovor, blok.odgovor);
    });
    assert.equal(korak.opcije, undefined);
    assert.equal(korak.blokovi.some((blok) => blok.vrsta === "highlight" && blok.uloga === "kljucna"), true);
    assert.equal(korak.blokovi.some((blok) => blok.vrsta === "kod"), true);
    assert.match(korak.putanja, /^client\/lekcije\/\d{2}-/);
    assert.equal(korak.delic.startsWith(`// ${korak.naslov}\n`), true, korak.naslov);
    assert.match(korak.delic, /\/\/ Kontrolna soba/);
  });
  assert.match(tema.steps[0].tekst, /Document Object Model/);
  assert.match(tema.steps[2].kljucnaIdeja, /textContent/);
  assert.match(tema.steps[6].delic, /preventDefault/);
  assert.match(tema.steps[7].kljucnaIdeja, /render/);
  assert.match(tema.steps[11].tekst, /structuredClone/);
  assert.match(tema.steps[11].diskusija.map((blok) => blok.odgovor).join("\n"), /state\.senzori/);
});

test("čas istorije nema Node, čas stranice ima client/index.html", () => {
  const istorija = lectures[0];
  const stranica = lectures[1];
  assert.equal(istorija.steps.some((korak) => tekst(korak).includes("node server/server.js")), false);
  assert.equal(istorija.steps.some((korak) => korak.putanja === "client/index.html"), false);
  assert.match(istorija.options.find((opcija) => opcija.ok).text, /Hipertekstni dokument/);
  assert.equal(stranica.steps.some((korak) => tekst(korak).includes("node server/server.js")), false);
  assert.equal(stranica.steps.some((korak) => korak.putanja === "client/index.html"), true);
  assert.match(stranica.options.find((opcija) => opcija.ok).why, /Osvežavanje vraća dokument/);
});

test("čas 6 ide od Node okruženja do provere API-ja", () => {
  const tema = dokument.teme[5];
  const cas = lectures[5];
  assert.equal(tema.naslov, "Node.js, HTTP server i Web API");
  assert.equal(tema.preduslov, lectures[4].outcome);
  assert.equal(dokument.teme[6].preduslov, tema.ishod);
  assert.equal(tema.steps.reduce((zbir, korak) => zbir + korak.minuta, 0), tema.predavanjeMinuta);
  assert.equal(tema.steps.reduce((zbir, korak) => zbir + korak.minuta, 0), 55);
  assert.equal(/express/i.test(JSON.stringify(tema)), false);
  assert.match(tema.rezerva.options.find((opcija) => opcija.ok).text, /404/);
  const naslovi = [
    "JavaScript izvan browsera",
    "Projekat, moduli i npm",
    "Od programa do HTTP servera",
    "Anatomija HTTP zahteva i odgovora",
    "Rute i parametri putanje",
    "JSON ulazni podaci i POST zahtev",
    "Ruter, handler i zajednička obrada",
    "Resursi, REST i CRUD",
    "Provera celog API-ja",
  ];
  assert.deepEqual(tema.steps.map((korak) => korak.naslov), naslovi);
  tema.steps.forEach((korak, indeks) => {
    const pitanja = korak.diskusija.filter((blok) => blok.vrsta === "pitanje");
    assert.equal(pitanja.length, 3, korak.naslov);
    assert.equal(cas.steps[indeks].pitalice.length, 3, korak.naslov);
    pitanja.forEach((blok, red) => {
      assert.equal(blok.oblik, "tekst", blok.id);
      assert.ok(blok.odgovor.trim(), blok.id);
    });
    assert.match(korak.putanja, /^client\/lekcije\/\d{2}-.+\.js$/);
    assert.match(korak.original, /\/\/ Kontrolna soba:/);
    assert.equal(/\bErr\b/.test(korak.delic), false);
    assert.equal(korak.putanja.startsWith("server/"), false);
  });
  const server = tema.steps.find((korak) => korak.naslov === "Od programa do HTTP servera");
  assert.match(server.original, /import http from 'node:http'/);
  assert.match(server.original, /http\.createServer/);
  assert.match(server.original, /server\.listen\(3000/);
  assert.match(server.original, /res\.end\('Zdravo sa servera'\)/);
  const moduli = lectures[3].steps.find((korak) => korak.naslov.startsWith("Moduli"));
  assert.equal(moduli.tekst.includes("JSON.stringify"), false);
  assert.equal(moduli.delic.includes("JSON.parse"), false);
  assert.match(tema.steps.at(-1).tekst, /\bfetch\b/);
});

test("preduslov časa 1 je priča pre stranice, a časa 2 je ishod istorije", () => {
  assert.equal(preduslovCasa(1), "Još nema fajla. Priča počinje pre stranice.");
  assert.equal(preduslovCasa(2), lectures[0].outcome);
  assert.match(lectures[0].outcome, /Web je usluga na Internetu/);
  assert.match(lectures[0].outcome, /Stranica je dokument/);
  assert.match(lectures[0].outcome, /server\/ još nema fajlove/);
});

test("tema istorije drži korake bez fajla", () => {
  const redosled = [
    "Počeci", "Paket", "Kako podaci stižu do odredišta?", "TCP i UDP",
    "HTTP: Od pouzdanog prenosa do Weba", "Hipertekst: od stranice do stranice, putem linkova", "Od URL-a do prikaza",
  ];
  const tema = dokument.teme[0];
  const sirovi = tema.steps;
  assert.deepEqual(sirovi.map((korak) => korak.naslov), redosled);
  for (const korak of sirovi) assert.ok(Number(korak.minuta) > 0, `${korak.naslov}: ${korak.minuta}`);
  assert.ok(sirovi.reduce((zbir, korak) => zbir + korak.minuta, 0) <= tema.predavanjeMinuta);
  const tacan = (naslov) => sirovi.find((korak) => korak.naslov === naslov).opcije.find((opcija) => opcija.ok).text;
  assert.equal(sirovi.find((korak) => korak.naslov === "Počeci").pitalice.every((p) => !p.opcije), true);
  assert.match(
    sirovi.find((korak) => korak.naslov === "TCP i UDP").pitalice[0].odgovor,
    /Kadar sme da se odbaci/,
  );
  assert.match(tacan("Hipertekst: od stranice do stranice, putem linkova"), /Veza je adresa drugog teksta/);
  assert.match(tacan("Od URL-a do prikaza"), /ime domena razreši u adresu/);
  for (const korak of sirovi) {
    assert.equal("putanja" in korak, false);
    assert.equal("isecak" in korak, false);
    assert.equal("delic" in korak, false);
  }
  assert.equal(
    sirovi.filter((korak) => korak.figura).map((korak) => korak.naslov).join(","),
    "TCP i UDP,Hipertekst: od stranice do stranice, putem linkova",
  );
  assert.deepEqual(
    sirovi.find((korak) => korak.naslov.startsWith("Hipertekst")).figura.cvorovi.map((cvor) => cvor.natpis),
    ["Tekst", "Veza", "Drugi tekst"],
  );
});

test("tema stranice drži isečke dokumenta, bez ugrađenog originala", () => {
  const redosled = [
    "Stranica", "Glava", "Naslov", "CSS model kutije", "Broj", "Dugme", "Veza",
    "Specifičnost selektora", "Selektor", "Okvir", "Osvežavanje", "Raspored pri uskom ekranu",
    "Dev alati", "Dva zahteva", "Semantika",
  ];
  const sirovi = dokument.teme[1].steps;
  assert.deepEqual(sirovi.map((korak) => korak.naslov), redosled);
  const broj = sirovi.find((korak) => korak.naslov === "Broj");
  assert.match(broj.isecak, /<p class="digit">24<\/p>/);
  assert.match(broj.kljucnaIdeja, /class/);
  assert.match(sirovi.find((korak) => korak.naslov === "Naslov").kljucnaIdeja, /h1/);
  assert.match(sirovi.find((korak) => korak.naslov === "Dugme").kljucnaIdeja, /button/);
  assert.match(sirovi.find((korak) => korak.naslov === "Dugme").kljucnaIdeja, /type/);
  const selektor = sirovi.find((korak) => korak.naslov === "Selektor");
  const okvir = sirovi.find((korak) => korak.naslov === "Okvir");
  assert.equal(selektor.isecak, "letter-spacing: 0.08em;");
  assert.match(selektor.kljucnaIdeja, /selektor/i);
  assert.equal(okvir.isecak, "border: 1px solid #3a342c;");
  assert.match(dokument.teme[1].pojmoviCasa.find((pojam) => pojam.id === "css").body, /calc/);
  assert.match(sirovi.find((korak) => korak.naslov === "Osvežavanje").isecak, /osvežavanje vraća dokument/);
  const semantika = sirovi.find((korak) => korak.naslov === "Semantika");
  assert.match(semantika.isecak, /naslov je h1/);
  assert.equal(semantika.isecak.includes("soba mašina"), false);
  assert.equal(sirovi.reduce((zbir, korak) => zbir + korak.minuta, 0), 55);
  for (const tema of dokument.teme) {
    for (const korak of tema.steps) {
      if ("original" in korak) {
        assert.equal(typeof korak.putanja, "string", korak.naslov);
        assert.equal(mapirajKorak(korak).original, korak.original);
        assert.equal(mapirajKorak(korak).ugradjen, true);
      } else if (korak.delic) {
        assert.equal(mapirajKorak(korak).original, korak.delic);
      }
    }
  }
});

test("rezerve 1–9 imaju pitanje, čas 10 nema glasanje", () => {
  const trag = [
    /CSS/,
    /Strogo poređenje/,
    /Metoda stoji jednom/,
    /Funkcija čeka klik/,
    /404/,
    /Drugi klik/,
    /CORS greške/,
    /HTTP 400/,
    /Browser ih ne dobija/,
    /[Cc]ache ikonice/,
  ];
  const istorija = lectures[0];
  const tekstIstorije = [istorija.rezerva.problem, ...istorija.rezerva.options.map((opcija) => opcija.text)].join("\n");
  assert.match(tekstIstorije, /Kadar sme da se odbaci/);
  assert.match(tekstIstorije, /dokument ne sme da izgubi bajt/);
  lectures.slice(1, 11).forEach((cas, i) => {
    assert.ok(cas.rezerva);
    assert.ok(cas.rezerva.options.length >= 2);
    assert.equal(cas.rezerva.options.filter((opcija) => opcija.ok).length, 1);
    const tekstRezerve = [cas.rezerva.problem, ...cas.rezerva.options.map((opcija) => opcija.text)].join("\n");
    assert.match(tekstRezerve, trag[i]);
  });
  const poslednji = lectures[11];
  assert.equal(poslednji.rezerva ?? null, null);
  assert.match(poslednji.izlaz, /gde se proverava pravo/i);
  assert.match(poslednji.izlaz, /gde stoji stanje/);
  assert.match(poslednji.izlaz, /ne dokazuje/);
  const soba = poslednji.steps.find((korak) => korak.naslov === "Jedna soba");
  assert.match(soba.primer, /Tip i predlog asistenta/);
  assert.equal(/osvrt/i.test(JSON.stringify(soba)), false);
});

test("gradivo ne krije termin kalkom", () => {
  const telo = JSON.stringify(dokument);
  for (const rec of [
    "žica", "knjigu na lancu", "lanac blokova", "dan zastave", "beli papir",
    "večni septembar", "Striming", "kolačić", "kredencijal",
    "framework-a", "celina upisa", "dovod", "guranja",
  ]) {
    assert.equal(telo.includes(rec), false, rec);
  }
  assert.equal(telo.includes("veza od kraja do kraja"), false);
  assert.match(telo, /komutacija paketa/);
  assert.match(telo, /veza između krajnjih uređaja/);
  assert.match(telo, /blockchain/);
  assert.match(telo, /opaque token/);
  assert.match(telo, /credential baze/);
});

test("nema preglednog spiska ni naslova Osvrt", () => {
  for (const cas of lectures) assert.equal(cas.overview, undefined);
  for (const tema of dokument.teme) assert.equal("overview" in tema, false);
  const naslovi = dokument.teme.flatMap((tema) => tema.steps.map((korak) => korak.naslov));
  assert.equal(naslovi.includes("Osvrt"), false);
  assert.match(dokument.dopunaGlosara.find((pojam) => pojam.id === "push").body, /SSE/);
  assert.match(dokument.dopunaGlosara.find((pojam) => pojam.id === "push").body, /WebSocket/);
});

test("svaki korak nosi pitalice redom, prva ostaje postojeća", () => {
  let saDrugom = 0;
  let bezDiskusije = 0;
  const kljucevi = { A: 0, B: 0 };
  for (const tema of dokument.teme) {
    for (const korak of tema.steps) {
      if (Array.isArray(korak.diskusija) && korak.diskusija.length === 0) {
        assert.equal(korak.pitalice, undefined, korak.naslov);
        assert.equal(korak.pitalica, undefined, korak.naslov);
        bezDiskusije += 1;
        continue;
      }
      assert.ok(Array.isArray(korak.pitalice) && korak.pitalice.length >= 2, korak.naslov);
      if ("pitalica" in korak) assert.equal(korak.pitalice[0].pitalica, korak.pitalica);
      assert.equal(korak.pitalice[0].analizaPitalice || "", korak.analizaPitalice || "");
      const mapiran = mapirajKorak(korak);
      assert.equal(mapiran.pitalice.length, korak.pitalice.length);
      assert.equal(mapiran.pitalica, korak.pitalice[0].pitalica);
      const saOdgovorom = (korak.opcije || []).some((o) => o.ok);
      if (saOdgovorom) {
        assert.equal(mapiran.opcije.find((o) => o.ok).text, korak.opcije.find((o) => o.ok).text);
      }
      for (const p of korak.pitalice) {
        assert.ok(p.pitalica, korak.naslov);
        if (!(p.opcije || []).length) continue;
        assert.ok(p.analizaPitalice, korak.naslov);
        assert.equal(p.opcije.filter((o) => o.ok).length, 1, p.pitalica);
      }
      if (korak.pitalice.length >= 2) saDrugom += 1;
      for (const p of korak.pitalice.slice(1)) {
        const drzi = (p.opcije || []).find((o) => o.ok);
        if (drzi) kljucevi[drzi.key] += 1;
      }
    }
  }
  assert.equal(bezDiskusije, 0);
  assert.equal(saDrugom, dokument.teme.reduce((n, t) => n + t.steps.length, 0) - bezDiskusije);
  assert.ok(kljucevi.A > 40 && kljucevi.B > 40);
});

test("čas 12 ne tvrdi da je upis prošao", () => {
  const cas = lectures[11];
  const tacno = cas.options.find((opcija) => opcija.ok);
  assert.match(tacno.text, /Ne znamo ishod/);
  assert.doesNotMatch(cas.outcome, /upis jeste prošao/);
  assert.equal(cas.steps.some((korak) => korak.objasnjenje.includes("upis jeste prošao")), false);
});
