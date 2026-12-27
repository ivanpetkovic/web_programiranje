# Web programiranje

Sajt časa za predavanja na Elektronskom fakultetu Univerziteta u Nišu. Autor kursa je **Ivan Petković**.

Tekst tema, koraka i pitalica je `kursevi/web_programiranje/kurs.json`. Cilj kursa, način objašnjavanja i povezujući primer su u [docs/kurs.md](docs/kurs.md). Šta ljuska radi je u [docs/platforma.md](docs/platforma.md).

## Instalacija i pokretanje

Potrebni su Node.js 22.13 ili noviji i npm.

Iz korena repozitorijuma:

```bash
npm ci
npm start
```

Sajt časa je na [http://127.0.0.1:8787](http://127.0.0.1:8787). U terminalu treba da se pojavi `Web Programiranje http://127.0.0.1:8787`.

Port menja promenljiva `PORT`. Panel sam, van toka časa, otvara se na [http://127.0.0.1:8787/client/index.html](http://127.0.0.1:8787/client/index.html).

### Baza

Baza je SQLite, u jednom fajlu, i dolazi uz Node. `npm start` pri prvom pokretanju napravi `soba.db` u korenu repozitorijuma, sa tabelama `ventilator` i `istorija` i isključenim ventilatorom. Restart procesa čuva režim. Kad ugasiš server i obrišeš `soba.db`, sledeće pokretanje kreće iznova.

Drugi fajl bira promenljiva `BAZA`:

```bash
BAZA=proba.db npm start
```

Fajl `soba.db` nije u Git-u. Node ispisuje upozorenje da je SQLite eksperimentalan deo Node-a.

### Docker

Docker nije potreban. Ko hoće da pokrene sajt u kontejneru:

```bash
docker compose up --build
```

Sajt ostaje na portu 8787, a baza je u volumenu `podaci`. `docker compose down` sklanja kontejner i ostavlja volumen. `docker compose down -v` briše i bazu.

### Lokalno stanje i beleške

Sajt pamti u browseru, pod jednim ključem u `localStorage`, napredak, podešavanja, paletu i beleške. Ništa od toga ne ide na server. Oblik zapisa i raspored zaglavlja su u [docs/izgled-i-lokalno-stanje.md](docs/izgled-i-lokalno-stanje.md).

### Provera

```bash
npm test
```

## Gde je šta

```text
site/          sajt časa
kursevi/web_programiranje/   kurs.json, rečnik i asseti tog kursa
client/        panel koji browser učitava
server/        Node proces, modul http, bez Express-a
test/          provere ljuske, editora i ugovora API-ja
docs/kurs.md   cilj, način objašnjavanja, povezujući primer
docs/platforma.md   šta sajt radi
GLOSSARY-MAP.md     pokazuje na rečnik kursa
```

`primeri/` drži samostalne primere. Svaki podfolder je jedan primer; `primer.json` daje natpis u selektoru. Kontrolna soba nije folder: to je stablo časa iz `client/` i `server/`, i ono je podrazumevani primer.
