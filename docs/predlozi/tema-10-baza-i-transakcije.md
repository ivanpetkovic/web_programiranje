# Tema 10: baza podataka i transakcije

Obrazloženje izmene. Konačan tekst koraka je u `kursevi/web_programiranje/kurs.json`.

## Zašto

Stara tema je imala 14 koraka od 3 do 5 minuta. Svaki je bio jedan pasus sa nepovezanim odlomkom, npr. samo `COMMIT`. SQL parametar se obrađivao dvaput, a upis bez transakcije triput. Nije bilo primera koji može da se pokrene, a gradivo se oslanjalo na Kontrolnu sobu.

## Odluke

- **Samostalan primer:** kartica za menzu. Kupovina su dva upisa, a pravilo `CHECK (saldo >= 0)` prirodno obara drugi, bez veštačkog kvara.
- **SQLite umesto PostgreSQL-a.** Dolazi uz Node od verzije 22.13, pa studentima ne trebaju ni instalacija ni Docker. Transakcije i parametri rade isto.
- **PostgreSQL i Docker** su dodatak za samostalni rad na kraju koraka 5.
- **Sve se radi iz terminala**, bez stranice.
- **Diskusija** ima 14 pitanja za čas i 10 za samostalni rad, odvojenih naslovom.
- **Dodatnih primera** je 4 umesto 8, jer su se četiri ponavljala.

| # | Korak | Min |
|---|---|---|
| 1 | Podaci koji prežive restart servera | 12 |
| 2 | Vrednost nije deo naredbe | 10 |
| 3 | Dva upisa, a uspeo je samo jedan | 9 |
| 4 | Transakcija: oba upisa ili nijedan | 13 |
| 5 | Kada server padne | 11 |

## Sledeće

Kontrolna soba i tema 11 još koriste PostgreSQL. Prelaze na SQLite u posebnoj izmeni. Do tada `server/baza.js` u prikazu lekcije u editoru ima samo odlomak iz teme 11, jer su stari koraci teme 10 bili izvor ostalih odlomaka.
