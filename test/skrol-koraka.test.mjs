import assert from "node:assert/strict";
import test from "node:test";
import { cekajHttp, otvoriStranu, pauza, pokreni, slobodanPort, ugasi } from "./chrome.mjs";

test("drugi korak počinje od vrha, a mesto u gradivu se pamti samo preko tabova", { timeout: 60000 }, async (t) => {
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
  await strana.posalji("Emulation.setDeviceMetricsOverride", { width: 1280, height: 600, deviceScaleFactor: 1, mobile: false });
  await strana.idi(`http://127.0.0.1:${portSajta}/#cas-1`);
  await pauza(800);

  const skrol = () => strana.vrednost("window.scrollY");
  const korak = () => strana.vrednost(`document.querySelector("#izbor-koraka-natpis").textContent.trim()`);
  const klik = async (selektor) => {
    await strana.vrednost(`document.querySelector(${JSON.stringify(selektor)}).click()`);
    await pauza(250);
  };
  const taster = async (key) => {
    await strana.vrednost(`document.body.dispatchEvent(new KeyboardEvent("keydown", { key: ${JSON.stringify(key)}, bubbles: true, cancelable: true }))`);
    await pauza(250);
  };
  const spusti = async () => {
    await strana.vrednost("window.scrollTo(0, 300)");
    await pauza(100);
    assert.equal(await skrol(), 300, "strana mora biti dovoljno duga za proveru");
  };

  await klik("#tab-koraci");
  for (const tab of ["#tab-diskusija", "#tab-editor"]) {
    await spusti();
    await klik(tab);
    assert.equal(await skrol(), 0, `${tab} počinje od vrha`);
    await klik("#tab-koraci");
    assert.equal(await skrol(), 300, `povratak sa ${tab}`);
  }

  const prelazi = [
    ["dugme Sledeći u biraču", () => klik(".birac-navigacija button:last-child"), /^Korak 2 /],
    ["taster nazad", () => taster("h"), /^Korak 1 /],
    ["taster napred", () => taster("l"), /^Korak 2 /],
    ["dugme Prethodni na dnu", () => klik("#cas .skok-koraka-nazad"), /^Korak 1 /],
    ["dugme Sledeći na dnu", () => klik("#cas .skok-koraka-dalje"), /^Korak 2 /],
  ];
  for (const [ime, prelaz, ocekivano] of prelazi) {
    await spusti();
    await prelaz();
    assert.match(await korak(), ocekivano, ime);
    assert.equal(await skrol(), 0, ime);
  }

  await spusti();
  await klik("#tab-diskusija");
  await klik(".diskusija-korak .skok-koraka-dalje");
  await klik("#tab-koraci");
  assert.match(await korak(), /^Korak 3 /);
  assert.equal(await skrol(), 0, "mesto iz prethodnog koraka ne važi za novi");
});
