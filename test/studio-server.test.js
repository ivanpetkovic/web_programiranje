const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const test = require("node:test");
const { dokumentJeKurs, skiniMinuteBlokova } = require("../server/kurs");

const KORENI = path.join(__dirname, "..");
const PORT = 8807;
const FASCIKLA = fs.mkdtempSync(path.join(os.tmpdir(), "kurs-studio-"));
const DATOTEKA = path.join(FASCIKLA, "kurs.json");

function zahtev(method, put, telo, zaglavlja = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: "127.0.0.1", port: PORT, path: put, method, headers: zaglavlja },
      (res) => {
        const delovi = [];
        res.on("data", (deo) => delovi.push(deo));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            body: Buffer.concat(delovi).toString("utf8"),
          });
        });
      }
    );
    req.on("error", reject);
    if (telo !== undefined) req.write(telo);
    req.end();
  });
}

test("upis kursa ide preko privremenog fajla", () => {
  const server = fs.readFileSync(path.join(KORENI, "server", "server.js"), "utf8");
  assert.match(server, /\.kurs-studio\.tmp/);
  assert.match(server, /renameSync\(privremeno, cilj\)/);
  assert.match(server, /KURS_DATOTEKA/);
  assert.match(server, /"web_programiranje", "kurs.json"/);
});

test("dokument kursa poznaje isporučeni kurs.json", () => {
  const kurs = JSON.parse(fs.readFileSync(path.join(KORENI, "kursevi", "web_programiranje", "kurs.json"), "utf8"));
  assert.equal(dokumentJeKurs(kurs), true);
  assert.equal(dokumentJeKurs({ themeCount: 1, topics: [] }), false);
  assert.equal(dokumentJeKurs({ themeCount: 1, topics: [{ steps: [null] }] }), false);
});

test("čuvanje skida minute sa pitanja, a ostavlja minute koraka", () => {
  const kurs = {
    title: "Proba",
    themeCount: 1,
    topics: [{
      title: "Jedna",
      minutes: 90,
      steps: [{
        title: "Korak",
        minutes: 4,
        discussion: [{ id: "q", kind: "pitanje", text: "A", minutes: 3, extra: "Još?" }],
      }],
    }],
  };
  skiniMinuteBlokova(kurs);
  assert.equal(kurs.topics[0].minutes, 90);
  assert.equal(kurs.topics[0].steps[0].minutes, 4);
  assert.equal(Object.hasOwn(kurs.topics[0].steps[0].discussion[0], "minutes"), false);
  assert.equal(dokumentJeKurs(kurs), true);
});

test("čuvanje kursa piše JSON i odbija dokument koji čas ne bi učitao", async () => {
  fs.writeFileSync(DATOTEKA, "{}\n");
  const proc = spawn(process.execPath, ["server/server.js"], {
    cwd: KORENI,
    env: {
      ...process.env,
      PORT: String(PORT),
      KURS_DATOTEKA: DATOTEKA,
      DATABASE_URL: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let dnevnik = "";
  proc.stdout.on("data", (deo) => {
    dnevnik += deo.toString();
  });
  proc.stderr.on("data", (deo) => {
    dnevnik += deo.toString();
  });
  try {
    await new Promise((resolve, reject) => {
      const rok = setTimeout(() => reject(new Error(dnevnik || "server nije krenuo")), 8000);
      const proveri = () => {
        if (!dnevnik.includes("Web Programiranje")) return;
        clearTimeout(rok);
        resolve();
      };
      proc.stdout.on("data", proveri);
      proc.stderr.on("data", proveri);
      proveri();
    });

    const kurs = {
      title: "Proba",
      themeCount: 1,
      topics: [{ title: "Jedna", steps: [{ title: "Korak" }] }],
    };
    const sacuvan = await zahtev("PUT", "/api/kurs", JSON.stringify(kurs), {
      "content-type": "application/json",
    });
    assert.equal(sacuvan.status, 200);
    assert.deepEqual(JSON.parse(sacuvan.body), { ok: true });
    assert.equal(fs.readFileSync(DATOTEKA, "utf8"), `${JSON.stringify(kurs, null, 2)}\n`);

    // Each locale has an independent file, including Studio saves and glossary reads.
    const engleski = { ...kurs, title: "English course" };
    const preSrpskog = fs.readFileSync(DATOTEKA, "utf8");
    const enSacuvan = await zahtev("PUT", "/api/kurs?lang=en", JSON.stringify(engleski), { "content-type": "application/json" });
    assert.equal(enSacuvan.status, 200);
    assert.equal(fs.readFileSync(DATOTEKA, "utf8"), preSrpskog);
    assert.deepEqual(JSON.parse((await zahtev("GET", "/kurs.en.json")).body), engleski);
    assert.deepEqual(JSON.parse((await zahtev("GET", "/kurs.json")).body), kurs);
    const enFajl = path.join(FASCIKLA, "kurs.en.json");
    const preEngleskog = fs.readFileSync(enFajl, "utf8");
    assert.equal((await zahtev("PUT", "/api/kurs?lang=en", "{", { "content-type": "application/json" })).status, 400);
    assert.equal(fs.readFileSync(enFajl, "utf8"), preEngleskog);
    fs.writeFileSync(path.join(FASCIKLA, "GLOSSARY.md"), "**Tema**:\nCelina kursa.\n");
    fs.writeFileSync(path.join(FASCIKLA, "GLOSSARY.en.md"), "**Topic**:\nA course unit.\n");
    assert.match((await zahtev("GET", "/recnik?lang=en")).body, /A course unit/);
    assert.match((await zahtev("GET", "/recnik")).body, /Celina kursa/);

    const los = await zahtev("PUT", "/api/kurs", "{", { "content-type": "application/json" });
    assert.equal(los.status, 400);
    assert.equal(fs.readFileSync(DATOTEKA, "utf8"), `${JSON.stringify(kurs, null, 2)}\n`);

    const trajanje = await zahtev(
      "PUT",
      "/api/kurs",
      JSON.stringify({ themeCount: 3, topics: [{ title: "A", steps: [{}] }] }),
      { "content-type": "application/json" }
    );
    assert.equal(trajanje.status, 400);
    assert.equal(JSON.parse(fs.readFileSync(DATOTEKA, "utf8")).title, "Proba");

    const struktura = {
      title: "Proba",
      themeCount: 1,
      topics: [{
        title: "Jedna",
        steps: [{
          title: "Korak",
          blocks: [{ id: "s1", kind: "struktura", text: "{\"kod\":[]}" }],
        }],
      }],
    };
    const saStrukturom = await zahtev("PUT", "/api/kurs", JSON.stringify(struktura), {
      "content-type": "application/json",
    });
    assert.equal(saStrukturom.status, 200);
    assert.equal(JSON.parse(fs.readFileSync(DATOTEKA, "utf8")).topics[0].steps[0].blocks[0].kind, "struktura");

    const nepoznato = {
      title: "Proba",
      themeCount: 1,
      topics: [{
        title: "Jedna",
        steps: [{
          title: "Korak",
          blocks: [{ id: "s1", kind: "nepoznato", text: "" }],
        }],
      }],
    };
    const odbijen = await zahtev("PUT", "/api/kurs", JSON.stringify(nepoznato), {
      "content-type": "application/json",
    });
    assert.equal(odbijen.status, 400);
    const teloOdbijenog = JSON.parse(odbijen.body);
    assert.equal(teloOdbijenog.greska, "dokument nije kurs");
    assert.match(teloOdbijenog.detalji.join("\n"), /kind: vrednost nije dozvoljena/);
    assert.equal(JSON.parse(fs.readFileSync(DATOTEKA, "utf8")).topics[0].steps[0].blocks[0].kind, "struktura");

    const saViskom = {
      title: "Proba",
      themeCount: 1,
      topics: [{ title: "Jedna", visak: "ostaje", steps: [{ title: "Korak" }] }],
    };
    const visak = await zahtev("PUT", "/api/kurs", JSON.stringify(saViskom), {
      "content-type": "application/json",
    });
    assert.equal(visak.status, 200);
    assert.equal(JSON.parse(fs.readFileSync(DATOTEKA, "utf8")).topics[0].visak, "ostaje");

    const preveliko = await zahtev("PUT", "/api/kurs", "x".repeat(2_000_001), {
      "content-type": "application/json",
    });
    assert.equal(preveliko.status, 400);
    assert.equal(JSON.parse(preveliko.body).greska, "telo je preveliko");
    assert.equal(JSON.parse(fs.readFileSync(DATOTEKA, "utf8")).topics[0].visak, "ostaje");

    const serverFajl = path.join(KORENI, "server", "server.js");
    const preServera = fs.readFileSync(serverFajl, "utf8");
    const skica = await zahtev(
      "POST",
      "/api/fajl",
      JSON.stringify({ strana: "server", put: "server.js", izvor: "const http = require(\"http\");\n" }),
      { "content-type": "application/json" }
    );
    assert.equal(skica.status, 200);
    assert.deepEqual(JSON.parse(skica.body), { sacuvan: false, pokretanje: true });
    assert.equal(fs.readFileSync(serverFajl, "utf8"), preServera);

    const stranica = await zahtev("GET", "/studio");
    assert.equal(stranica.status, 200);
    assert.match(stranica.body, /id="studio"/);
    const kosa = await zahtev("GET", "/studio/");
    assert.equal(kosa.status, 200);
    assert.match(kosa.body, /id="studio"/);
  } finally {
    proc.kill();
    await new Promise((resolve) => proc.on("exit", resolve));
    fs.rmSync(FASCIKLA, { recursive: true, force: true });
    fs.rmSync(path.join(path.dirname(DATOTEKA), ".kurs-studio.tmp"), { force: true });
  }
});
