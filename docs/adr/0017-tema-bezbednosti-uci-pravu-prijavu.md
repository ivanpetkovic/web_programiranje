# Tema bezbednosti uči pravu prijavu na zasebnom primeru

Tema o bezbednosti ide ispred teme o API komandama (sada tema 8). Gradi primer `primeri/8_sesije_cors` od nule: prijava imenom i lozinkom, nasumičan ključ sesije u HttpOnly cookie-ju, 401 i 403 na serveru, stranica i API na dva porta (origin, CORS, preflight, `credentials`), origin i site (`SameSite`), CSRF i isti tok u Express-u. Koraci nose kod u blokovima i više ne grade `server/sesija.js` u editoru.

Kontrolna soba ostaje kakva jeste: uloge preko pripremljenih sesija sa panela, bez naloga i lozinke (ADR 0003 i 0014). Biranje uloge na panelu je prečica za čas, a ne način prijave, pa ga gradivo ne objašnjava kao prijavu.

Prečica `{ "koja": "operater" }` kao primer prijave je odbačena jer studentima nije razumljiva. Prepravka cele Kontrolne sobe na pravu prijavu je odbačena kao preveliki zahvat u aplikaciju, testove ugovora i specifikaciju.
