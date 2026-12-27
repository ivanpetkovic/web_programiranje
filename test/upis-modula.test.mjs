import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { lectures } from "../site/js/lectures.js";
import { podeliZaUpis, tekstoviServera } from "../site/js/pregled.js";
import { stabloDo } from "../site/js/stablo.js";

const KOREN = fileURLToPath(new URL("..", import.meta.url));
const PORT = 8836;
const ADRESA = `http://127.0.0.1:${PORT}`;
const MODULI = ["soba.js", "ventilator.js", "sesija.js"];
const koraci = lectures.flatMap((tema) => tema.steps);

// Test menja fajlove servera, pa radi na kopiji projekta.
async function saKopijom(radnja) {
  const kopija = fs.mkdtempSync(path.join(os.tmpdir(), "upis-"));
  for (const deo of ["server", "client", "site", "kursevi", "primeri"]) {
    fs.cpSync(path.join(KOREN, deo), path.join(kopija, deo), { recursive: true });
  }
  for (const ime of MODULI) fs.copyFileSync(path.join(KOREN, "server", "prepared", ime), path.join(kopija, "server", ime));
  const proc = spawn(process.execPath, ["server/server.js"], {
    cwd: kopija,
    env: { ...process.env, PORT: String(PORT), BAZA: ":memory:", SAMO_CITANJE: "", RENDER: "" },
    stdio: ["ignore", "pipe", "ignore"],
  });
  const kraj = new Promise((resolve) => proc.once("exit", resolve));
  try {
    await Promise.race([
      new Promise((resolve) => proc.stdout.once("data", resolve)),
      kraj.then(() => { throw new Error("server nije krenuo"); }),
    ]);
    await radnja((ime) => fs.readFileSync(path.join(kopija, "server", ime), "utf8"));
  } finally {
    proc.kill();
    await kraj;
    fs.rmSync(kopija, { recursive: true, force: true });
  }
}

function upisi(ime, izvor) {
  return fetch(`${ADRESA}/api/fajl`, { method: "POST", body: JSON.stringify({ strana: "server", put: ime, izvor }) });
}

test("otvaranje editora na bilo kom koraku ne kvari module servera", async () => {
  await saKopijom(async (procitaj) => {
    const pre = Object.fromEntries(MODULI.map((ime) => [ime, procitaj(ime)]));
    const poslato = new Set();
    for (let i = 0; i < koraci.length; i += 1) {
      const { saljem } = podeliZaUpis(tekstoviServera(stabloDo(koraci, i).verzije, {}, "radna"));
      for (const [putanja, izvor] of Object.entries(saljem)) {
        const ime = putanja.slice("server/".length);
        if (poslato.has(ime + izvor)) continue;
        poslato.add(ime + izvor);
        await upisi(ime, izvor);
        assert.equal((await fetch(`${ADRESA}/api/soba`)).status, 200, `${koraci[i].naslov}: ${putanja}`);
      }
    }
    for (const ime of MODULI) assert.equal(procitaj(ime), pre[ime], ime);
  });
});

test("modul bez funkcije koju proces zove se odbija, a ceo modul se upisuje", async () => {
  await saKopijom(async (procitaj) => {
    const funkcije = { "soba.js": "citaj", "ventilator.js": "komanda", "sesija.js": "kljucZaUlogu" };
    for (const [ime, funkcija] of Object.entries(funkcije)) {
      const ceo = procitaj(ime);
      for (const los of ["/* samo komentar */\n", "module.exports = null;\n", `module.exports = { ${funkcija}: 1 };\n`]) {
        const odbijen = await upisi(ime, los);
        assert.equal(odbijen.status, 400, `${ime}: ${los}`);
        assert.match((await odbijen.json()).greska, /ne izvozi/);
        assert.equal(procitaj(ime), ceo);
      }
      const izmenjen = `// moja izmena\n${ceo}`;
      assert.equal((await upisi(ime, izmenjen)).status, 200, ime);
      assert.equal(procitaj(ime), izmenjen);
    }
    assert.equal((await fetch(`${ADRESA}/api/soba`)).status, 200);
  });
});
