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

## Kontrolna soba i tema 11

I Kontrolna soba je prešla na SQLite, da gradivo i editor koriste istu bazu:

- `server/baza.js` otvara fajl `soba.db` pri svakom pokretanju. `BAZA` bira drugi fajl. Paket `pg` je uklonjen.
- Javni sajt i dalje ne otvara bazu.
- U temi 11 PostgreSQL je zamenjen SQLite-om. Pitanje o portu u Docker kontejneru sada je pitanje o telefonu u lokalnoj mreži, sa istom poentom: adresa na kojoj server sluša određuje ko može da ga dosegne.
- `server/baza.js` u prikazu lekcije u editoru ima samo odlomak iz teme 11, jer su ostali odlomci dolazili iz starih koraka teme 10. Ceo fajl je na disku.
