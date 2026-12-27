# Kartica za menzu

Primer uz temu „Baza podataka i transakcije”. Ovo je stanje posle poslednjeg koraka, bez namernog pada iz tog koraka.

| Fajl | Uloga |
|---|---|
| `server.js` | server na `localhost:3000`: kartica, pretraga, uplata i kupovina |
| `baza.js` | tabele i sve SQL naredbe; kupovina je jedna transakcija |
| `pomocne.js` | gotove funkcije: slanje odgovora i čitanje tela |
| `kopija.js` | pravi kopiju baze u fajl `kopija.db` |

## Pokretanje

Potreban je Node.js 22.13 ili noviji. Paketi se ne instaliraju, jer SQLite dolazi uz Node.

```bash
cd primeri/10_menza
node server.js
```

U drugom terminalu:

```bash
curl -X POST localhost:3000/uplate -d '{"kartica":1,"iznos":200}'
curl -X POST localhost:3000/kupovine -d '{"kartica":1,"jelo":"rucak"}'
curl 'localhost:3000/kartica?id=1'
```

Drugi port: `PORT=3001 node server.js`.

Podaci su u fajlu `menza.db`. Kad ga obrišeš, sledeće pokretanje kreće od početnih kartica.

Dodatak o PostgreSQL-u i Dockeru opisan je na kraju poslednjeg koraka teme i nije u ovom folderu.
