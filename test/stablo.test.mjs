import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { lectures } from "../site/js/lectures.js";
import { ulaziUFajl } from "../site/js/prilog.js";
import { fajloviStrane, prethodnaVerzija, stabloDo } from "../site/js/stablo.js";

const koraci = lectures.flatMap((cas) => cas.steps);
const diskHtml = fs.readFileSync(new URL("../client/index.html", import.meta.url), "utf8");
const diskKorak = fs.readFileSync(new URL("../client/js/korak.js", import.meta.url), "utf8");

function indeks(naslov) {
  const nadjen = koraci.findIndex((korak) => korak.naslov === naslov);
  assert.ok(nadjen >= 0, naslov);
  return nadjen;
}

test("stranica drži početni index.html, ne poslednji fajl sa diska", () => {
  const stablo = stabloDo(koraci, indeks("Stranica"));
  assert.deepEqual(fajloviStrane(stablo, "client"), ["index.html"]);
  assert.equal(fajloviStrane(stablo, "server").length, 0);
  assert.match(stablo.verzije["client/index.html"], /<!DOCTYPE html>/);
  assert.equal(stablo.verzije["client/index.html"].includes("<h1"), false);
  assert.equal(stablo.verzije["client/index.html"].includes("<script"), false);
  assert.notEqual(stablo.verzije["client/index.html"].trim(), diskHtml.trim());
});

test("selektor je verzija tog koraka, ne stil sa diska", () => {
  const stablo = stabloDo(koraci, indeks("Selektor"));
  assert.deepEqual(fajloviStrane(stablo, "client"), ["index.html", "css/soba.css"]);
  assert.equal(stablo.verzije["client/css/soba.css"], "letter-spacing: 0.08em;\n");
  assert.equal(stablo.verzije["client/css/soba.css"].includes("Digital-7"), false);
  assert.equal(fajloviStrane(stablo, "client").includes("js/korak.js"), false);
});

test("semantika je skup delića dokumenta, bez skripti", () => {
  const html = stabloDo(koraci, indeks("Semantika")).verzije["client/index.html"];
  assert.match(html, /naslov je h1/);
  assert.match(html, /nema \/api\/soba/);
  assert.equal(html.includes("<script"), false);
  assert.equal(html.includes("soba mašina"), false);
});

test("prvi korak jezika dodaje svoj fajl, bez kasnijeg i bez korak.js", () => {
  const stablo = stabloDo(koraci, indeks("Šta je JavaScript i kako se izvršava?"));
  const html = stablo.verzije["client/index.html"];
  const js = stablo.verzije["client/lekcije/01-izvrsavanje.js"];
  assert.ok(fajloviStrane(stablo, "client").includes("lekcije/01-izvrsavanje.js"));
  assert.equal(fajloviStrane(stablo, "client").includes("lekcije/02-vrednosti.js"), false);
  assert.equal(fajloviStrane(stablo, "client").includes("js/korak.js"), false);
  assert.match(js, /console\.log\(2 \+ 3\)/);
  assert.equal(js.includes("JSON.parse"), false);
  assert.notEqual(js.trim(), diskKorak.trim());
  assert.equal(html.includes("<script"), false);
  assert.equal(html.includes("new Displej"), false);
  assert.notEqual(html.trim(), diskHtml.trim());
});

test("koraci jezika drže odvojene fajlove", () => {
  const rano = stabloDo(koraci, indeks("Šta je JavaScript i kako se izvršava?")).verzije["client/lekcije/01-izvrsavanje.js"];
  const nizovi = stabloDo(koraci, indeks("Nizovi i obrada kolekcija"));
  const moduli = stabloDo(koraci, indeks("Moduli i priprema za Web"));
  assert.equal(fajloviStrane(nizovi, "client").includes("lekcije/07-nizovi.js"), true);
  assert.equal(fajloviStrane(nizovi, "client").includes("lekcije/15-moduli.js"), false);
  assert.match(nizovi.verzije["client/lekcije/07-nizovi.js"], /brojevi\.map/);
  assert.match(moduli.verzije["client/lekcije/15-moduli.js"], /export function saberi/);
  assert.equal(moduli.verzije["client/lekcije/15-moduli.js"].includes("JSON.parse"), false);
  assert.equal(moduli.verzije["client/lekcije/07-nizovi.js"].includes("JSON.parse"), false);
  assert.notEqual(rano, nizovi.verzije["client/lekcije/07-nizovi.js"]);
  assert.equal(fajloviStrane(moduli, "client").includes("js/korak.js"), false);
});

test("prikaz stanja drži render u fajlu lekcije, a stranica sobe ostaje dokument", () => {
  const prikaz = stabloDo(koraci, indeks("Stanje, render i jednosmeran tok"));
  const forma = stabloDo(koraci, indeks("Formulari, unos i podrazumevane radnje"));
  assert.match(prikaz.verzije["client/lekcije/25-stanje.js"], /function render\(stanje\)/);
  assert.match(forma.verzije["client/lekcije/24-formular.js"], /preventDefault/);
  assert.equal(prikaz.verzije["client/index.html"].includes("<script"), false);
  assert.equal(prikaz.verzije["client/index.html"].includes("preventDefault"), false);
  assert.equal(fajloviStrane(prikaz, "client").includes("js/displej.js"), false);
  assert.equal(fajloviStrane(prikaz, "client").includes("js/prekidac.js"), false);
});

test("kraj teme DOM-a drži lekcije i ne otvara server", () => {
  const stablo = stabloDo(koraci, indeks("Dijagnostika"));
  const fajlovi = fajloviStrane(stablo, "client");
  for (const put of ["index.html", "css/soba.css", "lekcije/16-dom.js", "lekcije/33-dijagnostika.js"]) {
    assert.ok(fajlovi.includes(put), put);
    assert.notEqual((stablo.verzije[`client/${put}`] || "").trim(), "");
  }
  assert.equal(fajlovi.includes("js/strana.js"), false);
  assert.equal(fajlovi.includes("js/displej.js"), false);
  assert.equal(fajloviStrane(stablo, "server").length, 0);
  assert.match(stablo.verzije["client/index.html"], /naslov je h1/);
  assert.equal(stablo.verzije["client/index.html"].includes("preventDefault"), false);
  assert.match(stablo.verzije["client/lekcije/33-dijagnostika.js"], /function naKlik/);
});

test("server stablo kreće od prvog serverskog koraka", () => {
  assert.equal(fajloviStrane(stabloDo(koraci, indeks("Semantika")), "server").length, 0);
  const prvi = koraci.findIndex((korak) => korak.putanja && korak.putanja.startsWith("server/") && ulaziUFajl(korak.delic));
  // Tema 6 radi HTTP server u fajlovima lekcija, pa je prvi serverski fajl kursa ventilator.js iz teme 7.
  assert.equal(koraci[prvi].naslov, "Event loop na serveru");
  const stablo = stabloDo(koraci, prvi);
  assert.deepEqual(fajloviStrane(stablo, "server"), ["ventilator.js"]);
  assert.equal(stablo.verzije["server/server.js"], undefined);
  const kraj = stabloDo(koraci, koraci.length - 1);
  assert.ok(fajloviStrane(kraj, "server").includes("soba.js"));
  assert.ok(fajloviStrane(kraj, "server").includes("server.js"));
  assert.notEqual(stablo.verzije["server/ventilator.js"], kraj.verzije["server/ventilator.js"]);
  assert.ok(kraj.verzije["server/ventilator.js"].length > stablo.verzije["server/ventilator.js"].length);
});

test("razlika ide na prethodnu verziju fajla, ne na kraj kursa", () => {
  const i = indeks("Broj");
  const pre = prethodnaVerzija(koraci, i, "client/index.html");
  const sad = stabloDo(koraci, i).verzije["client/index.html"];
  const kraj = stabloDo(koraci, koraci.length - 1).verzije["client/index.html"];
  assert.match(pre, /<h1>Soba prekidača<\/h1>/);
  assert.equal(pre.includes('class="digit"'), false);
  assert.match(sad, /class="digit"/);
  assert.notEqual(sad, kraj);
  assert.equal(prethodnaVerzija(koraci, 0, "client/index.html"), null);
});
