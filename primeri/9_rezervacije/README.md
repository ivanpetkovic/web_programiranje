# Rezervacija autobuskih karata

Primer uz temu „Zahtevi preko nepouzdane mreže”. Ovo je stanje posle poslednjeg koraka.

| Fajl | Uloga |
|---|---|
| `server.js` | server na `localhost:3000`: slobodna mesta po polasku, rezervacija više karata, SSE i stranica |
| `pomocne.js` | gotove funkcije: slanje odgovora, čitanje tela i namerno kašnjenje |
| `client/index.html`, `client/app.js` | stranica za polazak `NI-NS-1830`: broj slobodnih mesta i forma |

## Pokretanje

```bash
node server.js
```

Otvori `http://localhost:3000`. Drugi port: `PORT=3001 node server.js`.

Parametar `?kasni=5000` odlaže odgovor pošto je server završio posao. Služi samo za eksperiment.

Promene uživo, preko SSE veze: `curl -N localhost:3000/dogadjaji/NI-NS-1830`.

Stranica je dodatak za samostalni rad (kraj koraka 3 i 5). Sve ostalo radi i iz terminala.

Podaci su u memoriji i nestaju kad se server ugasi.
