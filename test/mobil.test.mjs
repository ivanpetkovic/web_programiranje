import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { cekajHttp, otvoriStranu, pauza, pokreni, slobodanPort, snimci, ugasi } from "./chrome.mjs";

const css = fs.readFileSync(new URL("../site/css/site.css", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
const main = fs.readFileSync(new URL("../site/js/main.js", import.meta.url), "utf8");

const TEME = ["ugalj", "mornar", "pesak", "terakota"];

test("mobil: pad teme/koraka pre tabova, footer Tema+Pretraga+Podešavanja", () => {
  assert.match(html, /id="mobil-footer"/);
  assert.match(html, /id="mobil-ft-tema"/);
  assert.match(html, /id="mobil-ft-pretraga"/);
  assert.match(html, /id="mobil-ft-podesavanja"/);
  assert.equal(html.includes('id="mobil-ft-profil"'), false);
  const trakaCasa = html.indexOf('id="traka-casa"');
  const navRed = html.indexOf('id="mobil-nav-red"');
  const navTraka = html.indexOf('id="mobil-nav-traka"');
  const tabovi = html.indexOf('class="cas-tabovi"');
  const birac = html.indexOf('id="birac-mesto"');
  assert.ok(trakaCasa > 0 && trakaCasa < tabovi && tabovi < navRed && navTraka > navRed && navTraka < birac);
  assert.match(main, /mobilNavRed\.insertAdjacentElement\("afterend", casTabovi\)/);
  assert.match(main, /trakaCasaEl\.append\(casTabovi\)/);
  assert.match(css, /\.traka-casa,[\s\S]*?display: none !important/);
  assert.match(html, /id="mobil-ned-pad"/);
  assert.match(html, /id="mobil-ned-naslov"/);
  assert.match(html, /data-ikona="calendar-days"/);
  assert.match(html, /id="mobil-nav-prekidac"/);
  assert.match(html, /id="mobil-ned-sheet"/);
  assert.match(html, /id="mobil-kor-sredina"/);
  assert.match(html, /class="mobil-korak-lizac"/);
  assert.match(css, /mobil-izbor-lista/);
  assert.match(css, /mobil-glava-skupljena/);
  assert.match(css, /#birac-mesto :where\(\.birac\) \{ display: none;/);
});

test("mobil: ikona liste selektovana samo dok je red teme/koraka vidljiv", () => {
  assert.match(css, /\.mobil-nav-prekidac\[aria-pressed="true"\][\s\S]*background:\s*var\(--amber-dim\)/);
  assert.equal(css.includes("mobil-glava-skupljena:not(.mobil-nav-prisilno) .mobil-nav-prekidac"), false);
  assert.match(main, /setAttribute\("aria-pressed", String\(redVidljiv\)\)/);
});

function stilPrekidacaGradiva() {
  const dugme = document.querySelector("#mobil-nav-prekidac");
  const pomoc = document.querySelector("#pomoc");
  const stil = dugme ? getComputedStyle(dugme) : null;
  const pomocStil = pomoc ? getComputedStyle(pomoc) : null;
  const red = document.querySelector("#mobil-nav-red");
  const redStil = red ? getComputedStyle(red) : null;
  return {
    pritisnuto: dugme?.getAttribute("aria-pressed") === "true",
    pozadina: stil?.backgroundColor || "",
    pomocPozadina: pomocStil?.backgroundColor || "",
    redOpacity: Number(redStil?.opacity || 1),
    skupljeno: document.body.classList.contains("mobil-glava-skupljena"),
  };
}

function raspored() {
  const tabovi = document.querySelector(".cas-tabovi");
  const tabStil = tabovi ? getComputedStyle(tabovi) : null;
  const footer = document.querySelector("#mobil-footer");
  const navTraka = document.querySelector("#mobil-nav-traka");
  return {
    kolone: getComputedStyle(document.querySelector(".okvir")).gridTemplateColumns,
    footerVidljiv: footer && !footer.hidden && getComputedStyle(footer).display !== "none",
    footerStavke: document.querySelectorAll("#mobil-footer .mobil-ft").length,
    tabDisplay: tabStil?.display || "",
    navTrakaVidljiva: navTraka && !navTraka.hidden && getComputedStyle(navTraka).display !== "none",
    nedNaslov: document.querySelector("#mobil-ned-naslov")?.textContent || "",
    nedBroj: document.querySelector("#mobil-ned-broj")?.textContent || "",
    korGlava: document.querySelector("#mobil-kor-glava")?.textContent || "",
    stavkeTeme: document.querySelectorAll("#mobil-ned-lista .mobil-izbor-naslov").length,
    tabRoditelj: tabovi?.parentElement?.className || "",
    tabPosleNavReda: tabovi?.previousElementSibling?.id === "mobil-nav-red",
    trakaCasaVidljiva: getComputedStyle(document.querySelector("#traka-casa")).display !== "none",
  };
}

test("desktop 1440: dve kolone, bez footera", { timeout: 30000 }, async (t) => {
  const portSajta = await slobodanPort();
  const portChrome = await slobodanPort();
  const server = pokreni(process.execPath, ["server/server.js"], { PORT: String(portSajta) });
  let strana;
  t.after(() => {
    strana?.zatvori();
    ugasi(server);
  });
  await cekajHttp(`http://127.0.0.1:${portSajta}/`);
  strana = await otvoriStranu(portChrome);
  await strana.posalji("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await strana.idi(`http://127.0.0.1:${portSajta}/#cas-1`);
  await pauza(150);
  const desktop = await strana.vrednost(`(${raspored.toString()})()`);
  assert.equal(desktop.kolone.split(/\s+/).filter(Boolean).length, 2);
  assert.equal(desktop.footerVidljiv, false);
});

test("mobil: meni tema sa naslovima, koraci, swipe", { timeout: 60000 }, async (t) => {
  mkdirSync(snimci, { recursive: true });
  const portSajta = await slobodanPort();
  const portChrome = await slobodanPort();
  const server = pokreni(process.execPath, ["server/server.js"], { PORT: String(portSajta) });
  let strana;
  t.after(() => {
    strana?.zatvori();
    ugasi(server);
  });
  await cekajHttp(`http://127.0.0.1:${portSajta}/`);
  strana = await otvoriStranu(portChrome);
  await strana.posalji("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await strana.idi(`http://127.0.0.1:${portSajta}/#cas-2`);
  // lectures.js ima top-level await, pa main.js (prvi renderLecture, vezivanje klikova) radi tek
  // posle load događaja na kom idi() staje. Umesto fiksne pauze čekamo da se stanje zaista pojavi.
  async function dok(izraz, opis) {
    const kraj = Date.now() + 8000;
    let poslednje;
    while (Date.now() < kraj) {
      poslednje = await strana.vrednost(izraz);
      if (poslednje) return poslednje;
      await pauza(40);
    }
    assert.fail(`${opis}: ${JSON.stringify(poslednje)}`);
  }
  await dok(`location.pathname.startsWith("/tema/2/") && document.querySelector("#mobil-ned-broj")?.textContent === "2." && /^\\d+ \\/ \\d+$/.test(document.querySelector("#mobil-kor-glava")?.textContent || "")`, "mobilna traka teme");
  const pocetno = await strana.vrednost(`(${raspored.toString()})()`);
  assert.equal(pocetno.tabRoditelj, "cas-glava");
  assert.equal(pocetno.tabPosleNavReda, true);
  assert.equal(pocetno.trakaCasaVidljiva, false);
  assert.equal(pocetno.footerStavke, 3);
  assert.equal(pocetno.tabDisplay, "flex");
  assert.ok(pocetno.navTrakaVidljiva);
  assert.equal(pocetno.nedBroj, "2.");
  assert.ok(pocetno.nedNaslov.length > 3);
  assert.match(pocetno.korGlava, /^\d+ \/ \d+$/);

  const traka = await strana.posalji("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(snimci, "mobil-izbor-traka.png"), Buffer.from(traka.data, "base64"));

  await strana.vrednost(`document.querySelector("#mobil-ned-pad").click()`);
  await dok(`document.body.classList.contains("mobil-ned-sheet-otvoren") && document.querySelectorAll("#mobil-ned-lista .mobil-izbor-naslov").length >= 5`, "meni tema");
  const meni = await strana.vrednost(`(() => {
    const otvoren = document.body.classList.contains("mobil-ned-sheet-otvoren");
    const naslovi = [...document.querySelectorAll("#mobil-ned-lista .mobil-izbor-naslov")].map((el) => el.textContent.trim()).filter(Boolean);
    const brojevi = [...document.querySelectorAll("#mobil-ned-lista .mobil-izbor-krug")].map((el) => el.textContent.trim());
    return { otvoren, naslovi, brojevi };
  })()`);
  assert.ok(meni.otvoren);
  assert.ok(meni.naslovi.length >= 5);
  assert.ok(meni.brojevi.includes("2"));
  assert.ok(meni.naslovi.some((t) => t.includes("HTML")));
  assert.equal(meni.naslovi.some((t) => t.startsWith("Tema")), false);

  const meniSlika = await strana.posalji("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(snimci, "mobil-tema-meni.png"), Buffer.from(meniSlika.data, "base64"));

  await strana.vrednost(`document.querySelector("#mobil-kor-napred").click()`);
  await dok(`/^2 \\/ /.test(document.querySelector("#mobil-kor-glava").textContent)`, "korak napred");
  assert.match(await strana.vrednost(`document.querySelector("#mobil-kor-glava").textContent`), /2 \/ /);

  await strana.vrednost(`document.querySelector("#mobil-ft-pretraga").click()`);
  await pauza(60);

  const pre = await strana.vrednost(`location.pathname`);
  await strana.vrednost(`(() => {
    const el = document.querySelector("#mobil-nav-traka");
    const dodir = (x, y) => new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
    el.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [dodir(280, 120)], changedTouches: [dodir(280, 120)] }));
    el.dispatchEvent(new TouchEvent("touchend", { bubbles: true, touches: [], changedTouches: [dodir(80, 120)] }));
  })()`);
  await dok(`location.pathname !== ${JSON.stringify(pre)}`, "swipe nije promenio adresu");
  assert.notEqual(await strana.vrednost(`location.pathname`), pre);

  await strana.vrednost(`document.querySelector("#mobil-ft-podesavanja").click()`);
  await dok(`document.body.classList.contains("mobil-profil-otvoren")`, "podešavanja");
  assert.ok(await strana.vrednost(`document.body.classList.contains("mobil-profil-otvoren")`));
  const sheet = await strana.vrednost(`(() => {
    const mesto = document.querySelector("#mobil-opcije-mesto");
    return {
      naslovi: [...mesto.querySelectorAll(".opcije-naslov")].map((h) => h.textContent),
      plocice: mesto.querySelectorAll(".paleta-plocica").length,
      sirina: Math.round(mesto.querySelector(".segment-fonta").getBoundingClientRect().width),
      sirinaSheeta: Math.round(mesto.getBoundingClientRect().width),
      font: parseFloat(getComputedStyle(document.documentElement).fontSize),
    };
  })()`);
  assert.deepEqual(sheet.naslovi, ["Paleta", "Veličina fonta", "Način korišćenja", "Lokalno stanje"]);
  assert.equal(sheet.plocice, 4);
  assert.equal(sheet.sirina, sheet.sirinaSheeta);
  await strana.vrednost(`document.querySelector('#mobil-opcije-mesto [data-skala="1.125"]').click()`);
  await dok(`document.querySelector('#mobil-opcije-mesto [data-skala="1.125"]').getAttribute("aria-pressed") === "true"`, "font 1.125");
  const krupnije = await strana.vrednost(`({
    font: parseFloat(getComputedStyle(document.documentElement).fontSize),
    pritisnuto: document.querySelector('#mobil-opcije-mesto [data-skala="1.125"]').getAttribute("aria-pressed"),
    zapis: JSON.parse(localStorage.getItem("web-programiranje:stanje")).podesavanja.font,
  })`);
  assert.ok(Math.abs(krupnije.font - sheet.font * 1.125) < 0.05, JSON.stringify({ sheet, krupnije }));
  assert.equal(krupnije.pritisnuto, "true");
  assert.equal(krupnije.zapis, "1.125");

  for (const tema of TEME) {
    await strana.vrednost(`(() => { document.documentElement.dataset.tema = ${JSON.stringify(tema)}; })()`);
    await pauza(40);
    const t = await strana.posalji("Page.captureScreenshot", { format: "png" });
    writeFileSync(path.join(snimci, `mobil-izbor-${tema}.png`), Buffer.from(t.data, "base64"));
  }
});

test("mobil: ikona gradiva selektovana kad je red vidljiv", { timeout: 60000 }, async (t) => {
  const portSajta = await slobodanPort();
  const portChrome = await slobodanPort();
  const server = pokreni(process.execPath, ["server/server.js"], { PORT: String(portSajta) });
  let strana;
  t.after(() => {
    strana?.zatvori();
    ugasi(server);
  });
  await cekajHttp(`http://127.0.0.1:${portSajta}/`);
  strana = await otvoriStranu(portChrome);
  await strana.posalji("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await strana.idi(`http://127.0.0.1:${portSajta}/#cas-2`);
  await pauza(400);
  await strana.vrednost(`window.scrollTo(0, 0)`);
  await pauza(120);

  const vrh = await strana.vrednost(`(${stilPrekidacaGradiva.toString()})()`);
  assert.equal(vrh.pritisnuto, true);
  assert.ok(vrh.redOpacity > 0.5);
  assert.notEqual(vrh.pozadina, vrh.pomocPozadina);

  await strana.vrednost(`window.scrollTo(0, 320)`);
  await pauza(160);
  const skrol = await strana.vrednost(`(${stilPrekidacaGradiva.toString()})()`);
  assert.equal(skrol.skupljeno, true);
  assert.equal(skrol.pritisnuto, false);
  assert.ok(skrol.redOpacity < 0.5);
  assert.equal(skrol.pozadina, skrol.pomocPozadina);

  await strana.vrednost(`document.querySelector("#mobil-nav-prekidac").click()`);
  await pauza(160);
  const otvoren = await strana.vrednost(`(${stilPrekidacaGradiva.toString()})()`);
  assert.equal(otvoren.pritisnuto, true);
  assert.ok(otvoren.redOpacity > 0.5);
  assert.notEqual(otvoren.pozadina, otvoren.pomocPozadina);
});

test("mobil: tabovi ne skaču kad se skrol vrati na vrh", { timeout: 60000 }, async (t) => {
  const portSajta = await slobodanPort();
  const portChrome = await slobodanPort();
  const server = pokreni(process.execPath, ["server/server.js"], { PORT: String(portSajta) });
  let strana;
  t.after(() => {
    strana?.zatvori();
    ugasi(server);
  });
  await cekajHttp(`http://127.0.0.1:${portSajta}/`);
  strana = await otvoriStranu(portChrome);
  await strana.posalji("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await strana.idi(`http://127.0.0.1:${portSajta}/#cas-2`);
  await pauza(400);
  await strana.vrednost(`window.scrollTo(0, 240)`);
  await pauza(250);
  await strana.vrednost(`(() => {
    window.__logTabova = [];
    window.__logTabovaGotovo = false;
    let n = 0;
    const otkucaj = () => {
      const tab = document.querySelector(".cas-tabovi").getBoundingClientRect();
      window.__logTabova.push({
        y: window.scrollY,
        tab: tab.top,
        c: document.body.classList.contains("mobil-glava-skupljena"),
      });
      n += 1;
      if (n < 240) requestAnimationFrame(otkucaj);
      else window.__logTabovaGotovo = true;
    };
    requestAnimationFrame(otkucaj);
  })()`);
  for (let i = 0; i < 30; i++) {
    await strana.posalji("Input.dispatchMouseEvent", { type: "mouseWheel", x: 180, y: 420, deltaX: 0, deltaY: -12 });
    await pauza(50);
  }
  const kraj = Date.now() + 8000;
  while (Date.now() < kraj && !(await strana.vrednost(`window.__logTabovaGotovo === true`))) await pauza(40);
  const izvestaj = await strana.vrednost(`(() => {
    const log = window.__logTabova || [];
    let prebacivanja = 0;
    for (let i = 1; i < log.length; i++) if (log[i].c !== log[i - 1].c) prebacivanja++;
    let obrti = 0;
    for (let i = 2; i < log.length; i++) {
      const d1 = log[i - 1].tab - log[i - 2].tab;
      const d2 = log[i].tab - log[i - 1].tab;
      if (Math.abs(d1) >= 0.5 && Math.abs(d2) >= 0.5 && Math.sign(d1) !== Math.sign(d2)) obrti++;
    }
    const poslednji = log.at(-1) || { y: null, c: null, tab: null };
    const vrhovi = log.map((f) => f.tab);
    const tabRaspon = vrhovi.length ? Math.max(...vrhovi) - Math.min(...vrhovi) : 0;
    return { kadrova: log.length, prebacivanja, obrti, tabRaspon, y: poslednji.y, skupljeno: poslednji.c };
  })()`);
  assert.ok(izvestaj.kadrova > 100, JSON.stringify(izvestaj));
  assert.ok(izvestaj.y < 2, JSON.stringify(izvestaj));
  assert.equal(izvestaj.skupljeno, false, JSON.stringify(izvestaj));
  assert.ok(izvestaj.prebacivanja <= 2, JSON.stringify(izvestaj));
  assert.ok(izvestaj.obrti <= 1, JSON.stringify(izvestaj));
  assert.ok(izvestaj.tabRaspon < 8, JSON.stringify(izvestaj));
});
