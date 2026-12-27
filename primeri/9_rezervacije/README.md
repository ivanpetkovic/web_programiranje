# Rezervacija mesta

Primer uz temu „Zahtevi preko nepouzdane mreže”. Ovo je stanje posle poslednjeg koraka.

| Fajl | Uloga |
|---|---|
| `server.js` | server na `localhost:3000`: stranica, čitanje, rezervacija i događaji (SSE) |
| `client/index.html`, `client/app.js` | stranica sa brojem slobodnih mesta i formom |

## Pokretanje

```bash
node server.js
```

Otvori `http://localhost:3000`. Drugi port: `PORT=3001 node server.js`.

Parametar `?kasni=5000` odlaže odgovor pošto je server završio posao. Služi samo za eksperiment, isto kao prekidač na stranici.

Podaci su u memoriji i nestaju kad se server ugasi.
