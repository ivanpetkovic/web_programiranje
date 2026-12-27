const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, spawn } = require("node:child_process");
const test = require("node:test");

const KOREN = path.join(__dirname, "..");
const PORT = 8831;

function zahtev(method, put, telo) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: "127.0.0.1", port: PORT, path: put, method }, (res) => {
      const delovi = [];
      res.on("data", (deo) => delovi.push(deo));
      res.on("end", () => resolve({ status: res.statusCode, body: Buffer.concat(delovi).toString("utf8") }));
    });
    req.on("error", reject);
    if (telo !== undefined) req.write(JSON.stringify(telo));
    req.end();
  });
}

async function saServerom(okolina, radnja) {
  const env = { ...process.env, PORT: String(PORT), ...okolina };
  const proc = spawn(process.execPath, ["server/server.js"], { cwd: KOREN, env, stdio: ["ignore", "pipe", "pipe"] });
  let dnevnik = "";
  proc.stderr.on("data", (deo) => { dnevnik += deo; });
  try {
    await new Promise((resolve, reject) => {
      proc.stdout.once("data", resolve);
      proc.once("exit", () => reject(new Error(dnevnik || "server nije krenuo")));
    });
    await radnja(() => dnevnik);
  } finally {
    proc.kill();
    await new Promise((resolve) => (proc.exitCode !== null || proc.signalCode ? resolve() : proc.once("exit", resolve)));
  }
}

function otisak() {
  const h = crypto.createHash("sha256");
  for (const put of ["server/soba.js", "server/ventilator.js", "server/sesija.js", "server/server.js", "client/js/displej.js", "kursevi/web_programiranje/kurs.json", "kursevi/web_programiranje/kurs.en.json"]) {
    h.update(fs.readFileSync(path.join(KOREN, put)));
  }
  return h.digest("hex");
}

const IZMENE = [
  ["PUT", "/api/kurs", {}],
  ["PUT", "/api/kurs?lang=en", {}],
  ["PUT", "/api/ventilator", { ukljucen: true }],
  ["POST", "/api/fajl", { strana: "server", put: "soba.js", izvor: "module.exports = {};" }],
  ["POST", "/api/fajl/povrati", { strana: "server", put: "soba.js" }],
  ["POST", "/api/sesija", { koja: "operater" }],
  ["POST", "/api/prikljucen", { prikljucen: false }],
  ["POST", "/api/takt", { ukljucen: true }],
  ["POST", "/api/uloge", { ukljucen: true }],
  ["POST", "/api/baza", { ukljucen: true }],
  ["DELETE", "/api/kurs"],
  ["PATCH", "/api/soba", {}],
];

for (const [naziv, okolina] of [["SAMO_CITANJE=1", { SAMO_CITANJE: "1" }], ["RENDER", { RENDER: "true" }]]) {
  test(`javni server odbija svaku izmenu: ${naziv}`, async () => {
    const pre = otisak();
    // Otvaranje baze bi napravilo ovaj fajl.
    const baza = path.join(os.tmpdir(), `javni-${process.pid}-${PORT}.db`);
    await saServerom({ ...okolina, BAZA: baza }, async () => {
      const soba = (await zahtev("GET", "/api/soba")).body;
      for (const [method, put, telo] of IZMENE) {
        assert.equal((await zahtev(method, put, telo)).status, 403, `${method} ${put}`);
      }
      assert.equal((await zahtev("GET", "/api/soba")).body, soba);
      assert.equal((await zahtev("GET", "/kurs.json")).status, 200);
      for (const put of ["/", "/tema/7/k/2", "/studio"]) {
        assert.match((await zahtev("GET", put)).body, /<meta name="rezim-sajta" content="citanje" \/>/, put);
      }
      assert.equal(fs.existsSync(baza), false);
    });
    assert.equal(otisak(), pre);
  });
}

test("lokalni server i dalje prima izmene i nema oznaku javnog sajta", async () => {
  await saServerom({ SAMO_CITANJE: "", RENDER: "", BAZA: ":memory:" }, async () => {
    assert.equal((await zahtev("POST", "/api/takt", { ukljucen: false })).status, 200);
    assert.equal((await zahtev("GET", "/")).body.includes("rezim-sajta"), false);
  });
});

test("svaka ruta koja nije GET je na spisku proverenih izmena", () => {
  const izvor = fs.readFileSync(path.join(KOREN, "server", "server.js"), "utf8");
  const rute = [...izvor.matchAll(/method === "(PUT|POST|DELETE|PATCH)" && url\.pathname === "([^"]+)"/g)];
  assert.ok(rute.length >= 9);
  for (const [, method, put] of rute) assert.ok(IZMENE.some((i) => i[0] === method && i[1] === put), `${method} ${put}`);
});
