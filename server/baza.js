const path = require("path");
const { state } = require("./stanje");

// Baza je jedan fajl. Promenljiva BAZA bira drugi, na primer za testove.
const FAJL_BAZE = process.env.BAZA || path.join(__dirname, "..", "soba.db");

let otvorenaBaza = null;

function napraviTabele(baza) {
  baza.exec(`
    CREATE TABLE IF NOT EXISTS ventilator (
      id INTEGER PRIMARY KEY,
      ukljucen INTEGER NOT NULL CHECK (ukljucen IN (0, 1))
    );
    CREATE TABLE IF NOT EXISTS istorija (
      id INTEGER PRIMARY KEY,
      komanda TEXT NOT NULL,
      vreme TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

function ubaciPocetniRezim(baza) {
  baza.exec("INSERT OR IGNORE INTO ventilator (id, ukljucen) VALUES (1, 0)");
}

function ucitajRezim(baza) {
  const red = baza.prepare("SELECT ukljucen FROM ventilator WHERE id = 1").get();
  state.ukljucen = red.ukljucen === 1; // SQLite nema boolean, nego 0 i 1
}

function pripremiBazu() {
  // Učitava se tek ovde: server koji ne otvara bazu radi i bez SQLite-a u Node-u.
  const { DatabaseSync } = require("node:sqlite");
  const baza = new DatabaseSync(FAJL_BAZE);
  baza.exec("PRAGMA busy_timeout = 2000"); // drugi proces možda upravo piše
  napraviTabele(baza);
  ubaciPocetniRezim(baza);
  ucitajRezim(baza);
  otvorenaBaza = baza;
}

function dohvatiBazu() {
  return otvorenaBaza;
}

module.exports = { pripremiBazu, dohvatiBazu };
