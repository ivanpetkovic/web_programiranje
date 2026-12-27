const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const test = require("node:test");
const { komanda } = require("../server/ventilator");

function kontekst() {
  return { state: { ukljucen: false, prikljucen: true, baza: false }, db: null };
}

test("prazno, null i tekst nisu režim", async () => {
  for (const telo of [null, undefined, "da", 1, [], { ukljucen: "da" }, { ukljucen: true, visak: 1 }]) {
    const ctx = kontekst();
    const odgovor = await komanda(ctx, telo);
    assert.equal(odgovor.status, 400);
    assert.equal(ctx.state.ukljucen, false);
  }
});

test("uključivanje izvučenog ventilatora je 500 i ne menja režim", async () => {
  const ctx = kontekst();
  ctx.state.prikljucen = false;
  const odgovor = await komanda(ctx, { ukljucen: true });
  assert.equal(odgovor.status, 500);
  assert.equal(ctx.state.ukljucen, false);
});

test("pad istorije povlači celinu i ne menja režim", async () => {
  const ctx = kontekst();
  ctx.state.baza = true;
  ctx.db = new DatabaseSync(":memory:");
  ctx.db.exec("CREATE TABLE ventilator (id INTEGER PRIMARY KEY, ukljucen INTEGER); INSERT INTO ventilator VALUES (1, 0)");
  const rezim = () => ctx.db.prepare("SELECT ukljucen FROM ventilator").get().ukljucen;
  // Tabela istorija još ne postoji, pa drugi upis pada.
  const odgovor = await komanda(ctx, { ukljucen: true });
  assert.equal(odgovor.status, 500);
  assert.equal(ctx.state.ukljucen, false);
  assert.equal(rezim(), 0);
  ctx.db.exec("CREATE TABLE istorija (komanda TEXT)");
  assert.equal((await komanda(ctx, { ukljucen: true })).status, 200);
  assert.equal(rezim(), 1);
});

test("boolean režim se upisuje i vraća samo režim", async () => {
  const ctx = kontekst();
  const odgovor = await komanda(ctx, { ukljucen: true });
  assert.equal(odgovor.status, 200);
  assert.deepEqual(odgovor.body, { ukljucen: true });
  assert.equal(ctx.state.ukljucen, true);
});
