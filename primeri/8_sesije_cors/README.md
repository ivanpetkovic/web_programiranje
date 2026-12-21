# Sesije i CORS

Primer uz temu „Bezbednost: sesije, CORS i CSRF”.

| Fajl | Uloga |
|---|---|
| `server.js` | API na `localhost:3000`: prijava, sesija u cookie-ju, 401/403/400, CORS i zaštita od CSRF |
| `staticki.js` | šalje `client/` na `localhost:5500` (drugi origin, isti site) |
| `client/index.html`, `client/app.js` | panel: prijava i komanda ventilatoru |
| `napad/server.js`, `napad/zli.html` | maliciozna stranica na `127.0.0.1:5501` (drugi site) |
| `express/server.js` | isti API zapisan u Express-u |

Korisnici: `ana` / `ana123` (operater), `marko` / `marko123` (posmatrač).

## Pokretanje

```bash
npm install          # samo za express/server.js
node server.js       # API na http://localhost:3000
node staticki.js     # stranice na http://localhost:5500
node napad/server.js # maliciozna stranica na http://127.0.0.1:5501
```

Ako port 5500 zauzima Live Server, pokreni `PORT=5502 node staticki.js` i dodaj taj origin u `DOZVOLJENI`.

Umesto `node server.js` može `node express/server.js` (isti API, isti port).
