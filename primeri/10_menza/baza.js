import { DatabaseSync } from 'node:sqlite';

export const baza = new DatabaseSync('menza.db'); // napravi fajl ako ne postoji

baza.exec(`
  CREATE TABLE IF NOT EXISTS kartice (
    id INTEGER PRIMARY KEY,
    ime TEXT NOT NULL,
    saldo INTEGER NOT NULL CHECK (saldo >= 0)
  );
  INSERT OR IGNORE INTO kartice (id, ime, saldo)
  VALUES (1, 'Ana', 300), (2, 'Marko', 1000);
`);

baza.exec(`
  CREATE TABLE IF NOT EXISTS kupovine (
    id INTEGER PRIMARY KEY,
    kartica INTEGER NOT NULL REFERENCES kartice (id),
    jelo TEXT NOT NULL,
    cena INTEGER NOT NULL
  );
`);

export function nadjiKarticu(id) {
  return baza.prepare('SELECT id, ime, saldo FROM kartice WHERE id = ?').get(id);
}

export function uplati(id, iznos) {
  baza.prepare('UPDATE kartice SET saldo = saldo + ? WHERE id = ?').run(iznos, id);
}

export function nadjiPoImenu(ime) {
  return baza.prepare('SELECT id, ime, saldo FROM kartice WHERE ime = ?').all(ime);
}

export function kupi(kartica, jelo, cena) {
  baza.exec('BEGIN');
  try {
    baza.prepare('INSERT INTO kupovine (kartica, jelo, cena) VALUES (?, ?, ?)').run(kartica, jelo, cena);
    baza.prepare('UPDATE kartice SET saldo = saldo - ? WHERE id = ?').run(cena, kartica);
    baza.exec('COMMIT');
  } catch (greska) {
    baza.exec('ROLLBACK');
    throw greska; // server i dalje mora da sazna da kupovina nije uspela
  }
}

export function nadjiKupovine(kartica) {
  return baza.prepare('SELECT id, jelo, cena FROM kupovine WHERE kartica = ?').all(kartica);
}
