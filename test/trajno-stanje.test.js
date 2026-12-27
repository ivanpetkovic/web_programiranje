const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const test = require("node:test");

const KOREN = path.join(__dirname, "..");
const PORT = 8834;
const ADRESA = `http://127.0.0.1:${PORT}`;

async function saServerom(baza, radnja) {
  const env = { ...process.env, PORT: String(PORT), BAZA: baza, SAMO_CITANJE: "", RENDER: "" };
  const proc = spawn(process.execPath, ["server/server.js"], { cwd: KOREN, env, stdio: ["ignore", "pipe", "ignore"] });
  const kraj = new Promise((resolve) => proc.once("exit", resolve));
  try {
    await Promise.race([
      new Promise((resolve) => proc.stdout.once("data", resolve)),
      kraj.then(() => { throw new Error("server nije krenuo"); }),
    ]);
    return await radnja();
  } finally {
    proc.kill("SIGKILL");
    await kraj;
  }
}

const posalji = (method, put, telo) => fetch(ADRESA + put, { method, body: JSON.stringify(telo) });
const soba = async () => (await fetch(`${ADRESA}/api/soba`)).json();

test("režim i istorija prežive pad procesa, a nestaju sa fajlom baze", async () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "soba-"));
  const baza = path.join(folder, "soba.db");
  try {
    await saServerom(baza, async () => {
      assert.equal((await soba()).ukljucen, false);
      assert.deepEqual(await (await posalji("POST", "/api/baza", { ukljucen: true })).json(), { baza: true, dostupna: true });
      assert.equal((await posalji("PUT", "/api/ventilator", { ukljucen: true })).status, 200);
    });
    await saServerom(baza, async () => {
      await posalji("POST", "/api/baza", { ukljucen: true });
      const stanje = await soba();
      assert.equal(stanje.ukljucen, true);
      assert.deepEqual(stanje.istorija, ["ukljuci"]);
    });
    fs.rmSync(baza);
    await saServerom(baza, async () => assert.equal((await soba()).ukljucen, false));
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
});
