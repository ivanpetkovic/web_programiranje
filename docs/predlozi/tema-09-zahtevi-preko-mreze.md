# Predlog: Tema 9 — Zahtevi preko nepouzdane mreže

Jedna tema zamenjuje dve: „API komande, validacija i idempotentnost” (9) i „Svežina podataka, periodično čitanje i push” (11). Predlog je prenet u `kurs.json` i `kurs.en.json`. Konačni tekst koraka je tamo; ovaj dokument ostaje kao obrazloženje izmene. Tema je zatim skraćena na 5 koraka; razlike su u odeljku 10. Primer je posle toga proširen na više polazaka i više karata; to opisuje odeljak 11, a prelazak na terminal odeljak 12.

## 1. Cilj

Student posle teme odgovara na jedno pitanje: **šta ekran sme da tvrdi kad zahtevi kasne, gube se ili se ponavljaju?**

- Kod slanja: objasni zašto izostanak odgovora ne znači da komanda nije izvršena, i kada sme da je ponovi.
- Kod čitanja: objasni zašto je broj na ekranu poslednje poznato, a ne sadašnje stanje.

## 2. Zašto spajanje

- Tema 9 ima dve ideje u 15 koraka: server proverava telo, i ponavljanje komande. Tema 11 ima tri u 14: starost podatka, redosled odgovora i način osvežavanja.
- Većina koraka je pasus i isečak od jednog do tri reda. Nema celog servera i klijenta, pa se poenta ne vidi.
- Deo je već obrađen: provera tela u 6.6 i 8.3, trka dva čitanja u 7.8. Ponavljanje komande se vraća u 12.6 i 12.7.

## 3. Pristupi

| Pristup | Za | Protiv |
|---|---|---|
| **Jedna nova tema, 7 koraka** (izabrano) | Jedna poenta i jedan primer | Kurs ima 11 tema; menjaju se testovi, prevod i brojevi tema |
| Dve teme napisane iznova | Ostaje 12 tema | Gradivo za svaku je tanko |
| Spojiti postojeće korake | Najmanje posla | Ostaju ponavljanja i nepotpuni primeri |

## 4. Primer: rezervacija mesta u autobusu

Gradivo ne nastavlja primere iz prethodnih tema. Tema gradi svoj primer od nule. Kontrolna soba ostaje primer u editoru i ne pominje se u tekstu koraka.

Autobus ima 50 mesta. Jedna stranica pokazuje broj slobodnih mesta i šalje rezervaciju. Drugi putnici rezervišu u isto vreme, pa broj na ekranu zastareva sam od sebe. Greška se odmah razume: rezervisao sam dvaput.

| Zahtev | Odgovor |
|---|---|
| `GET /polazak` | `200` i `{ "slobodno": 46, "izmereno": "…" }` |
| `POST /rezervacije`, telo `{ "mesta": 2 }` | `201`; server sam dodeli id |
| `PUT /rezervacije/:id`, isto telo | `201` prvi put, `200` kad rezervacija već postoji |
| `GET /dogadjaji` | `text/event-stream`, broj mesta posle svake promene |

Neispravno telo dobija `400`, a zahtev za više mesta nego što ima `409`. Podaci su u memoriji procesa; baza je sledeća tema.

Parametar `?kasni=5000` odlaže odgovor pošto je server završio posao. On izaziva sve kvarove u temi: uz klijentski rok od 2 s odgovor se izgubi, a kod čitanja zakasni. U tekstu se jasno kaže da je to dodatak za eksperiment.

## 5. Koraci

Predavanje 55 minuta, diskusija 35, kao i do sada.

| # | Korak | Šta obuhvata | Min |
|---|---|---|---|
| 1 | Jedna rezervacija, od klika do odgovora | Gruba slika i dijagram; ceo server i stranica; ZAHTEV i ODGOVOR red po red; tri mesta gde mreža može da omane | 10 |
| 2 | Šta server prihvata | Funkcija `ispravno`; `"dva"`, `0`, `2.5`; zašto provera u formi nije dovoljna; `400` i `409`; JSON Schema kao zapis istog pravila | 8 |
| 3 | Odgovor nije stigao: da li je rezervisano? | Klijentski rok 2 s, server kasni; mesta su zauzeta iako klijent vidi grešku; ponovljen `POST` zauzme još dva | 8 |
| 4 | Komanda koja sme da se ponovi | `PUT` sa id-jem koji napravi klijent; termin idempotentnost tek pošto se efekat vidi; `Idempotency-Key` kao druga varijanta | 8 |
| 5 | Koliko je star broj na ekranu | `izmereno` i starost; komanda nije čitanje; `Cache-Control: no-store` naspram ikonice | 7 |
| 6 | Periodično čitanje i zakasneli odgovor | `setInterval` i preklapanje; `izmereno` odbacuje stariji podatak; `setTimeout` posle završenog čitanja | 8 |
| 7 | Server sam javlja promenu | SSE i `EventSource`; ponovno povezivanje; kada je dovoljno periodično čitanje | 6 |

Svaki korak:

- kreće od problema, a termin uvodi tek pošto je pojava viđena;
- ima ceo kod koji mu treba ili tačno označenu izmenu koda iz ranijeg koraka ove teme;
- ima 2–3 pitalice koje su razumljive bez teksta koraka.

**Diskusija:** „Ekran kaže da rezervacija nije uspela. Da li putnik sme ponovo da klikne?” Odgovor zavisi od komande, `POST` ili `PUT` sa istim id-jem.

## 6. Šta se još menja

- **Redosled:** nova tema je 9, PostgreSQL ostaje 10, „Ceo sistem” postaje 11.
- **Ceo sistem:** izlaze koraci „Ponovi prebacivanje” i „Ponovi postavljanje”. „Nepoznat ishod operacije” ostaje, jer tamo ulazi i baza.
- **Kod:** novi folder `primeri/9_rezervacije`, pokretljiv i ponuđen u selektoru editora. Kontrolna soba ostaje podrazumevani primer u editoru.
- **Prateći sadržaj:** `kurs.en.json`, pojmovi teme, samostalno učenje, dodatni primeri, `themeCount`.
- **Preduslov** teme PostgreSQL i teksta koji pominje temu o svežini (7.7).
- **Testovi** koji očekuju 12 tema i stare naslove: `koraci`, `model`, `kurs-engleski`, `krug-naziv`, `i18n`, `nav-skrol`.
- **Ikonica:** `tema-08.png` ostaje novoj temi; `tema-10.png` se više ne koristi u kursu.

## 7. Van obima

- Teme 10 i „Ceo sistem” u gradivu i dalje koriste ventilator. Po novom pravilu i njima treba svoj primer, ali to je zaseban posao.
- Kod Kontrolne sobe se ne menja.
- Prijava i korisnici se ne uvode; to je tema 8.

## 8. Provereno

- dva `POST` zahteva sa izgubljenim odgovorom: slobodna mesta 50 → 46;
- dva `PUT` zahteva sa istim id-jem i izgubljenim odgovorom: 46 → 44;
- `"dva"`, `0`, `2.5` i `null` dobijaju `400`;
- zakasnelo čitanje stiže poslednje, sa ranijim trenutkom merenja;
- SSE javlja novu vrednost posle upisa;
- zahtev kad nema mesta dobija `409`.

Kod posle svakog koraka je sklopljen iz isečaka i pokrenut, a stranica je proverena u browseru.

## 9. Razlika u odnosu na prvi predlog

Odgovor na čitanje nema polje `verzija`. Redosled se određuje po `izmereno`, koje je ionako potrebno za starost. Brojač verzija bi se vratio na nulu posle restarta servera, pa bi otvorena stranica odbacivala sve nove podatke. Verzija se u koraku 6 pominje kao druga mogućnost.

## 10. Skraćivanje na 5 koraka

Prva verzija nije stajala u 90 minuta: 362 linije koda u 47 isečaka i 45 pitanja. Odeljci 4 i 5 opisuju tu verziju. Sada važi:

- **Jedna rezervacija je jedno mesto.** Telo je `{ "ime": "Ana" }`, pa nema sabiranja mesta ni razlike između starog i novog broja.
- **Pomoćne funkcije** su gotov fajl `pomocne.js`, koji se ne objašnjava red po red.
- **Prva dva koraka rade se iz terminala.** Stranica se piše jednom, u koraku 3, odmah sa `PUT` zahtevom.
- **JSON Schema** ostaje u glavnom toku, u koraku 1.
- **SSE** se na času samo poredi sa periodičnim čitanjem. Kod je dodatak na kraju koraka 5.
- **Diskusija** ima 14 pitanja za čas i 12 za samostalni rad, odvojenih naslovom.

| # | Korak | Min |
|---|---|---|
| 1 | Jedna rezervacija i šta server odbija | 12 |
| 2 | Odgovor nije stigao: da li je rezervisano? | 9 |
| 3 | Komanda koja sme da se ponovi | 14 |
| 4 | Koliko je star broj na ekranu | 8 |
| 5 | Periodično čitanje i zakasneli odgovor | 12 |

## 11. Više polazaka i više karata

Odeljak 10 važi osim u ovome:

- **Prvo pitanje diskusije je zadatak:** osmisliti sistem za rezervaciju autobuskih karata. Gradivo zatim pravi baš taj sistem.
- **Server pamti** polaske (`NI-NS-1830` → ukupno mesta) i rezervacije (`{ polazak, broj }`). Slobodna mesta računa. Sedišta nisu numerisana.
- **Id polaska nema datum**, jer se prodaje samo za danas. Prodaja za sutra je pitanje za samostalni rad.
- **Korak 1 kreće bez validacije:** rezervacija za −30 karata prođe i slobodno je 77 mesta od 50. Provera se uvodi tek posle toga.
- **Traži 5, a ima 4:** `409` sa poljem `slobodno`, i ništa se ne rezerviše. Delimičnu rezervaciju server ne nudi sam.
- **`PUT` može da promeni broj karata**, pa se slobodna mesta računaju bez rezervacije koja se upisuje.
- **JSON Schema** je dodatak za samostalni rad na kraju koraka 1.
- **Čitanje** je `GET /polasci/:id`. Stranica prikazuje jedan polazak.
- **Diskusija** ima 14 pitanja za čas i 14 za samostalni rad.

## 12. Glavni tok kroz terminal

Raniji odeljci važe osim u ovome:

- **Svih 5 koraka radi se sa `curl`.** Stranica šalje iste zahteve, pa je dodatak za samostalni rad, na kraju koraka 3 i 5.
- **`pomocne.js` raste sa potrebom:** `sacekaj` se dodaje u koraku 2, a `posaljiFajl` tek u dodatku sa stranicom.
- **Id rezervacije ne postoji do koraka 3.** U koracima 1 i 2 `rezervacije` je niz, a `201` vraća rezervaciju bez id-ja. Uvodi se tek kad ga pravi klijent.
- **Korak 3** počinje nizom u kom isti red stoji dvaput. Zatim niz postaje mapa, uz razliku između trenutnog stanja i dnevnika izmena. Objašnjen je i `crypto.randomUUID()`.
- **Korak 4** je preko dva terminala. Polje se zove `vreme` umesto `izmereno`. `Cache-Control` se tu prvi put dodaje.
- **Korak 5:** trka se pravi na rezervacijama, sa `curl … &`, bez prekidača na stranici. SSE je u glavnom toku.
- **Minuti:** 12, 9, 11, 8 i 15. Diskusija ima 14 pitanja za čas i 16 za samostalni rad.
- **Telo rezervacije je samo `{ polazak, broj }`.** Ime se ne šalje: posle prijave bi server iz sesije znao ko rezerviše. Prijavu izostavljamo, pa se ne pamti čija je rezervacija.
