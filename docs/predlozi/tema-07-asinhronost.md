# Predlog: Tema 7 — Asinhronost, event loop i neuspeh

Predlog novog gradiva za temu 7 u `kursevi/web_programiranje/kurs.json` (`topics[6]`). Predlog je prenet u `kurs.json` i `kurs.en.json`. Konačni tekst koraka i pitanja je tamo; ovaj dokument ostaje kao obrazloženje izmene.

Ishod teme ostaje isti, „čekanje, podatak i greška”. Menjaju se redosled, dubina i pitanja.

---

## 1. Šta ne valja u trenutnoj verziji

### 1.1 Pitanja nisu samostalna

Pitalica se na času prikazuje sama, u tabu Diskusija, bez teksta koraka. Student koji uđe u sobu kasnije, ili uči sam, vidi samo pitanje i opcije. Sledeća pitanja ne mogu da se reše bez konteksta koji nije u pitanju:

| Korak / pitanje | Tekst pitanja | Šta nedostaje |
|---|---|---|
| 4/2 | „Zašto C stigne pre B?” | Nigde ne piše da je C `Promise.then`, a B `setTimeout`. Slova se uz to poklapaju sa ključevima opcija A, B, C. |
| 4/3 | „Šta zakazani setTimeout ne uradi odmah?” | Opcija govori „B se nikad ne ispiše”. B nije definisano. |
| 4/1 | „Šta će biti ispisano u browseru?” | Kod je u gradivu, ne u pitanju. Opcije „A B C D” mešaju izlaz i ključeve opcija. |
| 7/2 | „Zašto se 3 ispiše pre 2?” | Kod funkcije `f` nije u pitanju. |
| 6/1 | „Po čemu se ovo razlikuje od 500?” | „Ovo” je ugašen proces, ali to piše samo u tekstu koraka. |
| 2/1 | „Šta displej upiše?” | Ne piše na koji odgovor. |
| 3/1 | „Da li je odgovor stigao?” | Ne piše koji zahtev, ni šta je „izvučen kabl”. |
| 9/1 | „Gde se 500 vidi?” | Nema koda ni situacije. |
| 10/1 | „Šta await zaustavi?” | Nema koda. |
| 12/1 | „Šta ostane na displeju posle 200, dok nema novog čitanja?” | Polu-samostalno. Pretpostavlja raspored displeja. |
| 13/1 | „Da li drugi klik važi?” | Ne piše šta je prvi klik ni da zahtev još čeka. |
| 1/1 | „Koliko je vidljivih stanja displeja?” | Pitanje traži broj iz rečenice koja je upravo pročitana. To je reprodukcija, ne razumevanje. |

Pravilo koje treba da važi za svako pitanje u kursu je u odeljku 4.

### 1.2 Sadržaj

- **Promise nije uveden.** Nijedan korak ne kaže šta je Promise, koja su mu stanja (pending, fulfilled, rejected), ni šta radi `then`. Ipak se od koraka 4 nadalje pitanja oslanjaju na „Promise reakciju”, „odbacivanje” i „razrešenje”. `docs/kurs.md` kaže: „Poznavanje petlje ne podrazumeva leksički opseg, callback ni asinhronost. Čas ih uvodi kad primer do njih dođe.” Ovde čas ne uvodi ni callback ni Promise.
- **Nema problema koji asinhronost rešava.** Tema ne pokazuje da JavaScript ima jednu nit i da sinhrono čekanje zamrzne stranicu. Bez toga event loop izgleda kao pravilo napamet.
- **Event loop je jedan korak od 5 minuta.** Nema dijagrama toka, samo tekst `call stack: A → D / microtasks: C / tasks: B`. Ne vidi se gde timer i mreža čekaju (Web API), ni kada se crta ekran.
- **Ista ideja pet puta.** „500 nije catch” nose koraci 3, 5, 6, 9 i 11. „await ne blokira browser” nose koraci 7, 10, 13 i rezerva. To je oko 35 od 55 minuta na dve rečenice.
- **Redosled.** Event loop (korak 4) i `await` (korak 7) dolaze pre `fetch` (korak 8). Ishodi fetch-a (koraci 2, 3, 5, 6) dolaze pre nego što je fetch pokazan u kodu.
- **Nedostaje:** greška u async funkciji i `try/catch` oko `await`, `response.json()` kao drugi izvor greške, zahtev koji ne završava nikad (timeout, `AbortController`), redom ili paralelno (`Promise.all`), rešenje trke dva zahteva, i event loop na serveru (takt iz `lessonTerms` se pominje, ali se ne obrađuje).
- **Odgovori ne objašnjavaju.** Polje `why` u većini opcija doslovno ponavlja `promptAnalysis`, a ta ponavlja tekst koraka. Student koji je pogrešio ne dobija razlog zašto njegov izbor ne drži.

### 1.3 Greške u podacima

- Korak 12 „Posle uspeha” ima `snippet: "Err"`. Isečak koraka o uspehu pokazuje grešku.
- Korak 13, opcija B, `why` počinje sa „Rezerva ako je glavna pitalica već to rekla.” To je napomena autora koja je ostala u tekstu za studente.
- Korak 8, opcija A: „Adresa je bila na času 4.” Tema 4 je leksičko okruženje. `/api/soba` se u adresnoj traci prvi put pojavljuje u temi 2, a server u temi 6. Treba proveriti na koji čas se misli.
- Korak 3, isečak `if (!prikljucen) return 500;` nije kod iz `server/ventilator.js` i ne radi kao JavaScript handler.
- `subtitle` i `outcome` teme su isti tekst.
- Korak 7, opcija B: „…pa 3 mora pre toga slučajno.” Pogrešna opcija koja je očigledno besmislena ne proverava ništa.

---

## 2. Nova struktura

Četiri celine sa po dva koraka, ukupno 8 koraka. Predavanje traje 55 minuta, a diskusija 35, kao i do sada. Koraci su duži nego sada, oko 7 minuta, i svaki ima 1–4 kratke pitalice.

| # | Celina | Korak | Šta obuhvata | Vrsta | Min |
|---|---|---|---|---|---|
| 1 | I. Zašto asinhrono | Jedna nit i callback | Petlja koja zamrzne stranicu; `setTimeout` zakazuje, ne čeka | eksperiment | 6 |
| 2 | | Event loop: task i microtask | Dijagram toka; call stack, red microtask-ova, red task-ova | crtež + pitalica-kod | 9 |
| 3 | II. Promise i async/await | Promise | pending, fulfilled, rejected; `then`, `catch` | eksperiment | 5 |
| 4 | | async/await | Isti posao sa `then` i sa `await`; `await` suspenduje samo funkciju; `throw` i `try/catch`; redom ili `Promise.all` | pitalica-kod | 9 |
| 5 | III. fetch u Kontrolnoj sobi | fetch sa async/await | `Response` nije telo; `await response.json()` kao drugi izvor greške | aplikacija | 6 |
| 6 | | Tri ishoda zahteva i tri stanja displeja | 2xx, status koji nije ok, nema odgovora; timeout; čeka, podatak, greška | aplikacija | 9 |
| 7 | IV. Više zahteva odjednom | Dva klika, dva odgovora | Trka; prihvata se samo poslednji odgovor | aplikacija | 6 |
| 8 | | Event loop na serveru | Sinhroni handler zaustavi takt i druge klijente | aplikacija | 5 |
| | | | | **Ukupno** | **55** |

Tekuća tema 6 završava Node HTTP serverom. Tema 8 počinje komandama. Ova tema ostaje u klijentu (`client/js/displej.js`) do koraka 7, a korak 8 se vraća na `server/` da tema 8 počne od servera.

Naslov teme dobija async/await: **„Asinhronost: event loop, async/await i neuspeh”**.

---

## 3. Gradivo po koracima

U pitanjima ispod, kod koji se ispisuje koristi **reči** (`"početak"`, `"tajmer"`), ne slova. Ključevi opcija su A, B, C, D. Svaki izlaz je proveren pokretanjem u Node 22. Redosled task i microtask poslova je isti u browseru.

Pitanja su numerisana kao *korak.redni broj*. Pitanja koja nisu stala u 8 koraka prelaze u samostalno učenje (odeljak 6) kao S1–S4.

### Celina I. Zašto asinhrono

#### Korak 1. Jedna nit i callback

##### Jedna nit: petlja koja zamrzne stranicu

JavaScript u jednoj stranici izvršava jednu stvar u jednom trenutku. Jedan call stack, jedna nit. Dok se izvršava funkcija, ništa drugo iz te stranice ne radi: klik ne stiže do handler-a, tajmer ne okida, a browser ne crta novi izgled.

Ako bi `fetch` čekao odgovor kao obična petlja, stranica bi bila mrtva sve dok server ne odgovori. Sa sporom mrežom to su sekunde, a sa ugašenim serverom do isteka veze. Zato JavaScript ne čeka. Zakaže šta treba da se uradi kasnije i vrati se. Ostatak teme objašnjava kako to „kasnije” radi.

**Eksperiment** (u browser konzoli, na stranici sa dugmetom):

```javascript
document.body.onclick = () => console.log("klik");
const kraj = Date.now() + 3000;
while (Date.now() < kraj) {}   // tri sekunde zauzete niti
console.log("petlja gotova");
```

Kliknuti više puta tokom tri sekunde. Ništa se ne ispisuje dok petlja traje. Posle „petlja gotova” stižu svi klikovi.

##### Callback: funkcija za kasnije

Callback je funkcija koja se predaje drugom kodu da je on pozove kasnije. Već je viđen u temi o DOM-u: `addEventListener("click", fn)` ne poziva `fn`, nego je registruje. Isto radi `setTimeout(fn, ms)`. Vraća se odmah, a `fn` će pozvati okruženje (browser ili Node) kad istekne vreme i kad nit bude slobodna.

Brojanje vremena, mreža i čitanje fajla nisu deo JavaScript motora. To radi okruženje: Web API u browseru, libuv u Node-u. Motor samo kaže „javi mi”, i to „javi mi” je callback.

**Ključna ideja.** Jedna nit znači da sinhrono čekanje zaustavlja celu stranicu. Zato se posao zakazuje callback-om, a ne čeka.

**Pitanje 1.1**
> Stranica izvrši ovaj kod, a korisnik klikne tri puta tokom prve sekunde:
> ```javascript
> document.body.onclick = () => console.log("klik");
> const kraj = Date.now() + 3000;
> while (Date.now() < kraj) {}
> console.log("petlja gotova");
> ```
> Šta se vidi u konzoli i kada?

- A. Tri puta „klik” odmah, a „petlja gotova” posle tri sekunde. — *Ne drži. Handler klika je JavaScript. Ne može da se izvrši dok nit vrti petlju.*
- B. Posle tri sekunde „petlja gotova”, pa odmah tri puta „klik”. — **Tačno.** *Klikovi čekaju u redu i obrade se kad se stack isprazni.*
- C. Samo „petlja gotova”. Klikovi tokom petlje se gube. — *Ne drži. Browser beleži događaje. Gube se samo ako se stranica zatvori.*

*Analiza.* Opcija A pretpostavlja da browser prekida kod da bi obradio klik. Opcija C pretpostavlja da se događaj ne pamti. Ni jedno ni drugo ne važi. Događaj čeka svoj red.

**Pitanje 1.2**
> ```javascript
> console.log("pre");
> setTimeout(() => console.log("tajmer"), 1000);
> console.log("posle");
> ```
> Šta se ispisuje i približno kada?

- A. „pre”, pa posle jedne sekunde „tajmer”, pa „posle”. — *Ne drži. Pretpostavlja da `setTimeout` čeka kao `while` petlja. To bi zamrzlo stranicu na sekundu.*
- B. „pre” i „posle” odmah, „tajmer” posle oko jedne sekunde. — **Tačno.** *`setTimeout` registruje callback i vraća se.*
- C. „tajmer”, „pre”, „posle”. — *Ne drži. Ništa ne može da se izvrši pre prve linije.*

#### Korak 2. Event loop: task i microtask

##### Dijagram

Event loop je pravilo po kojem okruženje bira šta se sledeće izvršava. Ima tri mesta:

- **Call stack.** Kod koji se izvršava upravo sada. Kad funkcija počne, ostaje na stack-u dok se ne vrati. Ništa je ne prekida.
- **Red microtask-ova.** Reakcije na Promise (`then`, `catch`, nastavak posle `await`). Prazni se ceo, čim se stack isprazni.
- **Red task-ova** (macrotask). Tajmeri, klikovi, mrežni događaji, poruke. Uzima se **jedan** task po krugu.

**Šta je microtask.** Task dolazi spolja: korisnik je kliknuo, tajmer je istekao, stigao je paket sa mreže. Microtask ne dolazi spolja. To je nastavak koji je kod već obećao: reakcija na razrešen Promise ili ostatak `async` funkcije posle `await`. Zato ima prednost: započeti posao se završi pre nego što stigne išta novo spolja.

**Kod koji dijagram ilustruje.** Svaki čvor dijagrama je ime iz koda.

```javascript
function logger(poruka) {
  console.log(poruka);
}

function main() {
  logger("a");                          // call stack: main → logger → console.log

  dugme.addEventListener("click", function onClick() {
    logger("klik");                     // task: kad korisnik klikne
  });
  setTimeout(function onTimeout() {
    logger("tajmer");                   // task: kad istekne 0 ms
  }, 0);
  fetch("/api/soba").then(function onDone() {
    logger("odgovor");                  // microtask: kad se Promise razreši
  });

  logger("b");
}

main();
```

**Crtež 2 — event loop.** Raspored prati uprošćeni crtež sa table (stack, Web API, red, event loop u krug), a red je podeljen na dve trake. Bez trake microtask-ova crtež bi predvideo pogrešan redosled za `Promise.then` i `setTimeout(fn, 0)`, a baš to proveravaju pitanja ovog koraka.

```mermaid
document.body.onclick = () => console.log("klik");
const kraj = Date.now() + 3000;
while (Date.now() < kraj) {}
console.log("petlja gotova");
```

Čitanje po strelicama:

1. **Pokreni posao.** `main()` poziva `logger("a")`, a on `console.log`. Zatim `main` predaje okruženju `addEventListener`, `setTimeout` i `fetch`; svaki poziv se odmah vrati, pa `main` ispiše i `b`.
2. **Posao gotov.** `onTimeout` i `onClick` ulaze u red task-ova. Kad stigne odgovor, Promise od `fetch` se razreši i `onDone` ulazi u red microtask-ova.
3. **Sledeći callback.** Prvo **svi** microtask-ovi, pa **jedan** task.
4. **Kad je stack prazan.** Callback ide na stack samo kad je prazan, pa nijedan callback ne prekida `main`.

Ispis: `a`, `b`, pa ostalo redom kojim se poslovi završe. Posle microtask-ova browser sme da iscrta stranicu. Microtask koji doda novi microtask produžava isti krug, pa beskonačan lanac microtask-ova zamrzne ekran isto kao `while` petlja.

##### Primena na kod

Primena dijagrama na kod. Prvo se označi svaka linija: sinhrono, microtask ili task. Zatim se prati krug.

**Eksperiment.**

```javascript
console.log("početak");
setTimeout(() => console.log("tajmer"), 0);
Promise.resolve().then(() => console.log("obećanje"));
console.log("kraj");
```

Izlaz: `početak`, `kraj`, `obećanje`, `tajmer`.

**Tekstualni dijagram** (uz crtež 2, za tablu):

```text
korak   call stack            microtask red   task red
1       log("početak")        —               —
2       setTimeout(...)       —               [tajmer]
3       Promise.then(...)     [obećanje]      [tajmer]
4       log("kraj")           [obećanje]      [tajmer]
5       — (prazan)            → obećanje      [tajmer]
6       — (prazan)            —               → tajmer
```

**Ključna ideja.** Jedan krug: ceo sinhroni kod, pa svi microtask-ovi, pa eventualno crtanje, pa jedan task. `setTimeout(fn, 0)` znači „najranije u sledećem task-u”, ne „odmah”.

**Pitanje 2.1**
> ```javascript
> console.log("početak");
> setTimeout(() => console.log("tajmer"), 0);
> Promise.resolve().then(() => console.log("obećanje"));
> console.log("kraj");
> ```
> Kojim redom se ispisuju reči?

- A. početak, tajmer, obećanje, kraj — *Ne drži. Čita kod odozgo kao da se callback-ovi izvršavaju na mestu gde su napisani.*
- B. početak, kraj, obećanje, tajmer — **Tačno.** *Sinhrono, pa microtask, pa task.*
- C. početak, kraj, tajmer, obećanje — *Ne drži. Tajmer je registrovan ranije, ali je task. Microtask red se prazni pre sledećeg task-a.*
- D. početak, obećanje, tajmer, kraj — *Ne drži. Nijedan callback ne prekida sinhroni kod.*

**Pitanje 2.2**
> ```javascript
> console.log("početak");
> setTimeout(() => console.log("tajmer"), 0);
> Promise.resolve().then(() => console.log("obećanje"));
> console.log("kraj");
> ```
> Ovaj kod ispisuje `početak`, `kraj`, `obećanje`, `tajmer`. Tajmer je registrovan **pre** Promise reakcije i ima kašnjenje 0 ms. Zašto se ipak „obećanje” ispiše pre „tajmer”?

- A. Zato što Promise reakcija ide u red microtask-ova, a on se prazni pre nego što event loop uzme sledeći task, bez obzira na to ko je ranije registrovan. — **Tačno.**
- B. Zato što `setTimeout` sa 0 ms zapravo čeka najmanje 4 ms. — *Ne drži. Ograničenje od 4 ms postoji samo za ugnežđene tajmere. I sa 0 ms tajmer bi bio task iza microtask-a.*
- C. Zato što se kraći tekst izvrši brže. — *Ne drži. Sadržaj callback-a ne utiče na raspored.*

**Pitanje 2.3**
> ```javascript
> function logger(poruka) {
>   console.log(poruka);
> }
>
> function main() {
>   logger("a");                          // call stack: main → logger → console.log
>
>   dugme.addEventListener("click", function onClick() {
>     logger("klik");                     // task: kad korisnik klikne
>   });
>   setTimeout(function onTimeout() {
>     logger("tajmer");                   // task: kad istekne 0 ms
>   }, 0);
>   fetch("/api/soba").then(function onDone() {
>     logger("odgovor");                  // microtask: kad se Promise razreši
>   });
>
>   logger("b");
> }
>
> main();
> ```
> Ovaj kod registruje tri callback-a. Koji od njih ide u red microtask-ova?

- A. `onClick`, jer klik mora da se obradi što pre. — *Ne drži. Klik dolazi spolja, od korisnika. To je task.*
- B. `onDone`, jer je reakcija `then` na Promise koji vraća `fetch`. — **Tačno.** *Reakcije na Promise su microtask-ovi.*
- C. `onTimeout`, jer ima kašnjenje 0 ms. — *Ne drži. Tajmer je task i sa kašnjenjem 0 ms.*
- D. Sva tri, jer su sva tri callback-ovi. — *Ne drži. Callback može biti task ili microtask. Odlučuje izvor: okruženje ili Promise.*

**Pitanje 2.4**
> Event loop u browseru završio je sinhroni kod. U redu microtask-ova su dve `then` reakcije, a u redu task-ova jedan istekao `setTimeout` i jedan klik. Šta se izvršava sledeće?

- A. `setTimeout`, jer je prvi ušao u neki red. — *Ne drži. Redovi se ne porede po vremenu ulaska. Microtask red ima prednost.*
- B. Obe `then` reakcije, jedna za drugom. Tek posle toga jedan task. — **Tačno.** *Microtask red se prazni ceo pre sledećeg task-a.*
- C. Prva `then` reakcija, pa `setTimeout`, pa druga `then`. — *Ne drži. Pretpostavlja da se redovi smenjuju po jedan. Microtask red se prazni do kraja.*
- D. Klik, jer korisnički događaji imaju prednost. — *Ne drži. Klik je task kao i tajmer.*

### Celina II. Promise i async/await

#### Korak 3. Promise

Callback-ovi se teško slažu. Svaka operacija prima svoj callback za uspeh i svoj za grešku, a niz operacija postane piramida. Promise je objekat koji predstavlja ishod koji još nije poznat. Ima tačno tri stanja:

- **pending:** ishod još nije poznat;
- **fulfilled:** operacija je uspela i ima vrednost;
- **rejected:** operacija nije uspela i ima razlog (obično `Error`).

Promise se razreši **jednom**. Iz pending prelazi u fulfilled ili rejected i tu ostaje. `then(fn)` registruje reakciju na uspeh, `catch(fn)` reakciju na neuspeh. Reakcija ide u red microtask-ova, čak i ako je Promise već razrešen.

```mermaid
stateDiagram-v2
  [*] --> pending: new Promise / fetch(...)
  pending --> fulfilled: resolve(vrednost)
  pending --> rejected: reject(greška) ili throw
  fulfilled --> [*]: then(fn) dobija vrednost
  rejected --> [*]: catch(fn) dobija grešku
```

**Eksperiment.**

```javascript
const p = new Promise((resolve) => setTimeout(() => resolve(24), 1000));
console.log(p);            // Promise { <pending> }
p.then((t) => console.log("temperatura", t));
```

**Ključna ideja.** Promise nije vrednost, nego obećanje vrednosti ili greške. Razrešava se jednom.

**Pitanje 3.1**
> ```javascript
> const p = new Promise((resolve, reject) => {
>   resolve("prvo");
>   reject(new Error("drugo"));
>   resolve("treće");
> });
> p.then((v) => console.log("uspeh:", v))
>  .catch((e) => console.log("greška:", e.message));
> ```
> Šta se ispisuje?

- A. uspeh: prvo — **Tačno.** *Prvo razrešenje važi. Kasniji pozivi `reject` i `resolve` ništa ne menjaju.*
- B. greška: drugo — *Ne drži. Pretpostavlja da greška ima prednost. Promise je već fulfilled.*
- C. uspeh: treće — *Ne drži. Pretpostavlja da poslednji poziv pobeđuje, kao dodela promenljivoj.*
- D. uspeh: prvo, pa greška: drugo — *Ne drži. Promise ima jedan ishod.*

#### Korak 4. async/await

##### Isti posao, dva zapisa

`async/await` nije novi mehanizam. To je drugi zapis lanca `then`/`catch`, koji se čita odozgo nadole kao sinhroni kod. Oba zapisa ispod rade isto:

```javascript
// then / catch
function procitaj() {
  return fetch("/api/soba")
    .then((response) => response.json())
    .then((telo) => { displej.textContent = String(telo.temperatura); })
    .catch(() => { displej.textContent = "Err"; });
}

// async / await
async function procitaj() {
  try {
    const response = await fetch("/api/soba");
    const telo = await response.json();
    displej.textContent = String(telo.temperatura);
  } catch {
    displej.textContent = "Err";
  }
}
```

Pravila zapisa:

- `await` sme da stoji samo u `async` funkciji (i na najvišem nivou ES modula).
- `async` funkcija **uvek** vraća Promise. `return 24` daje Promise ispunjen sa 24, a `throw` daje odbijen Promise.
- `await p` daje vrednost ispunjenog Promise-a, ili baca razlog odbijenog, pa ga hvata obično `try/catch`.

##### Nastavak funkcije

`async` funkcija uvek vraća Promise. `await p` radi tri stvari: ako `p` nije spreman, **suspenduje ostatak te funkcije**, vraća kontrolu pozivaocu, a kad se `p` razreši, zakazuje nastavak funkcije kao microtask. Ostatak stranice za to vreme radi.

`await` ne blokira nit. Pauzira samo jednu funkciju. To je isti mehanizam kao `then`, samo zapisan kao da je kod sinhron.

```mermaid
sequenceDiagram
  participant Poz as Pozivalac
  participant F as async f()
  participant MQ as Red microtask-ova
  Poz->>F: f()
  F->>F: console.log(1)
  F-->>Poz: await: suspenduj, vrati Promise
  Poz->>Poz: console.log(3)
  Note over Poz: stack prazan
  MQ->>F: nastavak posle await
  F->>F: console.log(2)
```

##### Greška u async funkciji

`throw` unutar async funkcije ne izleti pozivaocu kao obična greška. Pretvori vraćeni Promise u rejected. Zato se greška hvata na dva načina: `.catch` na Promise-u, ili `try/catch` oko `await`.

`try/catch` hvata odbijen Promise **samo ako se na njega čeka** (`await`) unutar `try` bloka. `return neuspeh()` bez `await` izlazi iz `try` pre nego što se Promise razreši.

Odbijen Promise koji niko ne obradi postaje „unhandled rejection”: upozorenje u browser konzoli, a u Node-u podrazumevano prekid procesa.

##### Redom ili zajedno

Dva `await` jedan za drugim čekaju redom. Drugi zahtev ne polazi dok prvi ne završi. Ako zahtevi ne zavise jedan od drugog, mogu da krenu zajedno: `Promise.all([a, b])` čeka sve i odbija se čim jedan ne uspe. `Promise.allSettled` čeka sve i vraća ishod svakog.

**Ključna ideja.** `async` funkcija vraća Promise. `await` suspenduje samo tu funkciju, a ne nit. `throw` postaje odbijen Promise, koji se hvata sa `try/catch` oko `await`. Dva nezavisna `await`-a redom čekaju zbir vremena, a `Promise.all` najduže od njih.

**Pitanje 4.1**
> ```javascript
> async function f() {
>   console.log(1);
>   await Promise.resolve();
>   console.log(2);
> }
> f();
> console.log(3);
> ```
> Kojim redom se ispisuju brojevi?

- A. 1, 2, 3 — *Ne drži. Čita `await` kao „čekaj ovde, pa idi dalje”. To bi blokiralo pozivaoca.*
- B. 1, 3, 2 — **Tačno.** *Kod pre prvog `await` je sinhron. Nastavak je microtask.*
- C. 3, 1, 2 — *Ne drži. Telo async funkcije počinje odmah pri pozivu, sinhrono.*

**Pitanje 4.2**
> Stranica ima dugme „Pročitaj” sa handler-om `async () => { const r = await fetch("/api/soba"); ... }`. Server odgovara tek posle pet sekundi. Korisnik za to vreme klikne dugme „Isključi”. Šta se dešava sa tim klikom?

- A. Obradi se odmah. Handler „Pročitaj” je suspendovan na `await`, stack je prazan, a klik je novi task. — **Tačno.**
- B. Čeka pet sekundi, jer je stranica u `await`-u. — *Ne drži. Pretpostavlja da `await` drži nit kao `while` petlja.*
- C. Odbaci se, jer je u toku zahtev. — *Ne drži. Browser ne odbacuje događaje zbog zahteva u toku.*

**Pitanje 4.3**
> ```javascript
> async function f() { throw new Error("x"); }
> const p = f();
> console.log(p instanceof Promise);
> p.catch((e) => console.log("uhvaćeno:", e.message));
> console.log("posle");
> ```
> Šta se ispisuje?

- A. Ništa. `throw` prekine skriptu pre `console.log`. — *Ne drži. Važi za običnu funkciju. Async funkcija pretvara `throw` u odbijen Promise.*
- B. true, posle, uhvaćeno: x — **Tačno.** *`catch` reakcija je microtask i ide posle sinhronog „posle”.*
- C. true, uhvaćeno: x, posle — *Ne drži. Reakcija na Promise ne prekida sinhroni kod.*

**Pitanje 4.4**
> ```javascript
> const cekaj = (ms) => new Promise((r) => setTimeout(r, ms));
> async function redom()  { await cekaj(1000); await cekaj(1000); }
> async function zajedno() { await Promise.all([cekaj(1000), cekaj(1000)]); }
> ```
> Koliko približno traje `redom()`, a koliko `zajedno()`?

- A. 2 s i 2 s — *Ne drži. Pretpostavlja da `Promise.all` izvršava redom. Oba tajmera počnu pri pozivu `cekaj`, pre `Promise.all`.*
- B. 2 s i 1 s — **Tačno.**
- C. 1 s i 1 s — *Ne drži. U `redom` drugi `cekaj` se poziva tek posle prvog `await`.*

### Celina III. fetch u Kontrolnoj sobi

#### Korak 5. fetch sa async/await

Isti `GET /api/soba` koji je ranije otvoren kroz adresnu traku sada polazi iz koda, bez nove stranice. `fetch(url)` odmah vraća Promise. Kad stignu statusna linija i zaglavlja, taj Promise se ispuni objektom `Response`. Telo možda još nije ni stiglo. `response.json()` je **drugi** Promise: čita telo do kraja i parsira ga kao JSON.

Iz toga slede dva mesta čekanja i dva mesta greške:

```javascript
const response = await fetch("/api/soba");   // čekanje 1: statusna linija
const telo = await response.json();          // čekanje 2: telo + JSON.parse
```

**Fajl:** `client/js/displej.js`.

**Ključna ideja.** `await fetch(...)` daje `Response` kad stigne statusna linija. Telo traži drugi `await`: `await response.json()`.

**Pitanje 5.1**
> ```javascript
> const response = await fetch("/api/soba");
> console.log(response.temperatura);
> ```
> Server odgovori `200 OK` sa telom `{"temperatura":24,"ukljucen":false}`. Šta se ispisuje?

- A. 24 — *Ne drži. Pretpostavlja da je `Response` već parsirano telo.*
- B. undefined — **Tačno.** *`Response` nema polje `temperatura`. Treba `(await response.json()).temperatura`.*
- C. Promise { <pending> } — *Ne drži. `await` je već razrešio fetch. `Response` jeste stigao.*

**Pitanje 5.2**
> Server odgovori `200 OK`, ali telo je tekst `Internal error`, ne JSON. Kod je:
> ```javascript
> try {
>   const r = await fetch("/api/soba");
>   console.log("status", r.status);
>   const t = await r.json();
>   console.log("telo", t);
> } catch (e) {
>   console.log("catch", e.name);
> }
> ```
> Šta se ispisuje?

- A. status 200, pa telo Internal error — *Ne drži. `json()` ne vraća tekst koji nije JSON.*
- B. status 200, pa catch SyntaxError — **Tačno.** *fetch je uspeo, a parsiranje nije. To je drugi izvor greške.*
- C. catch TypeError — *Ne drži. Mreža je uspela. TypeError dolazi kad odgovora nema.*

#### Korak 6. Tri ishoda zahteva i tri stanja displeja

##### Tri ishoda

Svaki `fetch` iz Kontrolne sobe završi na jedan od tri načina. Ekran ih može prikazati isto, ali uzrok i popravka nisu isti.

| Ishod | Primer u sobi | fetch Promise | `response.ok` | Network panel |
|---|---|---|---|---|
| Odgovor, uspeh | Soba pročitana | fulfilled | `true` (200–299) | 200 |
| Odgovor, neuspeh | Ventilator nije priključen | fulfilled | `false` | 500 |
| Nema odgovora | Node proces ugašen, nema mreže | **rejected** (`TypeError`) | — | (failed), bez statusa |

`fetch` odbija Promise samo kad HTTP razmena nije završena. Status 500 jeste završena razmena: server je odgovorio i rekao da posao nije uspeo. O tome da li je 500 greška odlučuje kod (`if (!response.ok)`), ne `fetch`.

```mermaid
flowchart TD
  Z["await fetch('/api/soba')"] --> Q{"Stigao HTTP odgovor?"}
  Q -- "ne: proces ugašen, nema mreže, timeout" --> REJ["Promise rejected<br/>TypeError ili AbortError"]
  REJ --> C["catch: Err, uzrok: nema veze"]
  Q -- "da" --> OK{"response.ok?<br/>status 200–299"}
  OK -- "ne: 4xx, 5xx" --> E["grana !response.ok<br/>Err, uzrok: status"]
  OK -- "da" --> J["await response.json()"]
  J --> JP{"Telo je JSON?"}
  JP -- "ne" --> C2["catch: SyntaxError"]
  JP -- "da" --> D["displej: cifre"]
```

**Kod** (`client/js/displej.js`):

```javascript
async function procitaj() {
  displej.textContent = "----";
  try {
    const response = await fetch("/api/soba");
    if (!response.ok) {
      displej.textContent = "Err";
      console.warn("status", response.status);
      return;
    }
    const telo = await response.json();
    displej.textContent = String(telo.temperatura);
  } catch (greska) {
    displej.textContent = "Err";
    console.warn("bez odgovora", greska.name);
  }
}
```

##### Zahtev koji ne završava

Postoji i četvrti slučaj: server primi vezu, ali ne odgovori. Handler se zaglavio ili čeka bazu. `fetch` nema podrazumevani rok, pa displej ostaje na `----` dok browser ne odustane, a to mogu biti minuti. Klijent zato postavlja svoj rok:

```javascript
const response = await fetch("/api/soba", { signal: AbortSignal.timeout(3000) });
```

Posle 3 s Promise se odbija sa `TimeoutError`. Isti mehanizam (`AbortController`) koristi se i za ručno otkazivanje zahteva koji više nije potreban, što treba koraku 7.

##### Tri stanja displeja

Ekran mora da razlikuje tri stanja zahteva: **čeka** (`----`), **podatak** (cifre) i **greška** (`Err`). Ako se tokom čekanja ostave stare cifre, korisnik misli da gleda sveže merenje. Ako se posle greške ostave stare cifre, ekran tvrdi da je čitanje uspelo.

Posle uspeha cifre ostaju do sledećeg čitanja. To nije isto što i „temperatura je i dalje ta”. Podatak stari čim stigne, a to je problem teme 10 (svežina).

```mermaid
stateDiagram-v2
  [*] --> ceka: klik „Pročitaj”
  ceka: čeka (----)
  podatak: podatak (cifre)
  greska: greška (Err)
  ceka --> podatak: 2xx i ispravan JSON
  ceka --> greska: status nije ok
  ceka --> greska: rejected (nema veze, timeout, loš JSON)
  podatak --> ceka: novo čitanje
  greska --> ceka: novo čitanje
```

**Ključna ideja.** Odgovor 2xx, odgovor koji nije ok i izostanak odgovora su tri različita ishoda. `fetch` odbija Promise samo u trećem. Displej razlikuje čeka, podatak i grešku.

**Pitanje 6.1**
> ```javascript
> try {
>   const r = await fetch("/api/soba");
>   console.log("status", r.status, "ok", r.ok);
> } catch (e) {
>   console.log("catch", e.name);
> }
> ```
> Server je pokrenut i za `/api/soba` vrati `500 Internal Server Error` sa JSON telom `{"greska":"ventilator nije priključen"}`. Šta se ispisuje?

- A. catch TypeError — *Ne drži. Pretpostavlja da `fetch` odbija Promise za svaki status koji nije uspeh.*
- B. status 500 ok false — **Tačno.** *Odgovor je stigao, pa je fetch Promise ispunjen. Neuspeh se čita iz statusa.*
- C. status 500 ok true — *Ne drži. `ok` je true samo za 200–299.*

**Pitanje 6.2**
> ```javascript
> try {
>   const r = await fetch("/api/soba");
>   console.log("status", r.status, "ok", r.ok);
> } catch (e) {
>   console.log("catch", e.name);
> }
> ```
> Node proces Kontrolne sobe je ugašen. Na portu niko ne sluša. Šta se ispisuje i šta Network panel pokazuje za zahtev?

- A. status 500 ok false. Network: 500. — *Ne drži. Statusni kod 500 šalje server. Ugašen server ne šalje ništa.*
- B. catch TypeError. Network: zahtev bez statusa (failed). — **Tačno.**
- C. Ništa. `await` čeka zauvek. — *Ne drži. Odbijena veza vraća grešku odmah. Večno čekanje nastaje kad server primi vezu, a ne odgovori.*

**Pitanje 6.3**
> Server Kontrolne sobe primi zahtev `GET /api/soba`, ali handler nikad ne pozove `odgovor.end()`. Klijent poziva `await fetch("/api/soba")` bez opcija. Šta se dešava sa displejem koji je pre poziva postavljen na `----`?

- A. Odmah prelazi u `Err`, jer server nije odgovorio. — *Ne drži. Klijent ne zna da odgovor neće stići. Veza je otvorena.*
- B. Ostaje na `----` dok browser ne odustane od veze, što nije pod kontrolom koda. — **Tačno.** *Bez `signal` roka `await` čeka.*
- C. Pokazuje 0, jer prazno telo daje 0. — *Ne drži. Telo nije ni počelo da stiže.*

**Pitanje 6.4**
> Displej Kontrolne sobe pokazuje `24`. Korisnik klikne „Pročitaj”, kod **ne** postavlja `----` pre `fetch`-a, a server odgovara 500 tek posle 10 s. Šta korisnik vidi tih 10 sekundi i zašto je to problem?

- A. `24`, a izgleda kao sveže merenje iako je čitanje u toku i neće uspeti. — **Tačno.** *Zato stanje „čeka” mora biti vidljivo.*
- B. `Err`, jer browser zna da će doći 500. — *Ne drži. Klijent ne zna ishod dok odgovor ne stigne.*
- C. Prazan displej, jer `fetch` briše DOM. — *Ne drži. `fetch` ne menja DOM. Samo naš kod menja.*

### Celina IV. Više zahteva odjednom

#### Korak 7. Dva klika, dva odgovora

Pošto `await` ne blokira stranicu, korisnik može da klikne „Pročitaj” dva puta pre nego što prvi odgovor stigne. Tada postoje dva zahteva u letu. Mreža ne garantuje redosled odgovora: sporiji, ranije poslat zahtev može stići poslednji i upisati stariji podatak preko novijeg. To je **trka** (race condition).

```mermaid
sequenceDiagram
  participant K as Korisnik
  participant D as displej.js
  participant S as Server
  K->>D: klik 1
  D->>S: GET /api/soba (zahtev 1)
  K->>D: klik 2
  D->>S: GET /api/soba (zahtev 2)
  S-->>D: odgovor 2: 25 °C (brz)
  D->>D: displej = 25
  S-->>D: odgovor 1: 22 °C (spor, stariji)
  D->>D: displej = 22 (pregazi noviji)
```

Rešenja, od najprostijeg:

1. Onemogućiti dugme dok zahtev traje (`dugme.disabled = true`).
2. Brojati zahteve i prihvatiti samo odgovor poslednjeg:

   ```javascript
   let poslednji = 0;
   async function procitaj() {
     const broj = ++poslednji;
     const response = await fetch("/api/soba");
     const telo = await response.json();
     if (broj !== poslednji) return;   // stigao je zastareli odgovor
     displej.textContent = String(telo.temperatura);
   }
   ```
3. Otkazati prethodni zahtev preko `AbortController`.

**Ključna ideja.** Pošto `await` ne blokira stranicu, dva zahteva mogu biti u letu. Odgovori ne stižu nužno redom, pa se zastareli odgovor mora prepoznati.

**Pitanje 7.1**
> ```javascript
> let prikaz = "";
> const cekaj = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
> async function procitaj(ms, v) { prikaz = await cekaj(ms, v); }
>
> procitaj(300, "22 °C");   // prvi klik, sporiji odgovor
> procitaj(100, "25 °C");   // drugi klik, brži odgovor
> setTimeout(() => console.log(prikaz), 500);
> ```
> Šta se ispisuje posle 500 ms?

- A. 25 °C, jer je drugi klik noviji. — *Ne drži. Pretpostavlja da redosled klikova određuje redosled upisa. Upisuje onaj ko poslednji završi.*
- B. 22 °C — **Tačno.** *Sporiji prvi odgovor stiže posle bržeg i pregazi ga.*
- C. Prazno, jer drugi poziv otkaže prvi. — *Ne drži. Ništa u kodu ne otkazuje zahtev.*

**Pitanje 7.2**
> ```javascript
> let prikaz = "";
> const cekaj = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
> let poslednji = 0;
> async function procitaj(ms, v) {
>   const broj = ++poslednji;
>   const t = await cekaj(ms, v);
>   if (broj !== poslednji) return;
>   prikaz = t;
> }
>
> procitaj(300, "22 °C");   // prvi klik, sporiji odgovor
> procitaj(100, "25 °C");   // drugi klik, brži odgovor
> setTimeout(() => console.log(prikaz), 500);
> ```
> Šta se ispisuje posle 500 ms i zašto?

- A. 25 °C. Prvi poziv ima `broj` 1, a kad završi, `poslednji` je 2, pa izađe bez upisa. — **Tačno.**
- B. 22 °C. Provera ništa ne menja jer oba poziva dele `poslednji`. — *Ne drži. Upravo zato što dele `poslednji`, prvi vidi da nije poslednji.*
- C. Prazno. Oba poziva izađu. — *Ne drži. Drugi poziv ima `broj` 2, a `poslednji` je 2.*

#### Korak 8. Event loop na serveru

Node server Kontrolne sobe ima isti model: jedna nit, jedan event loop. Takt iz `lessonTerms` (`setInterval` koji menja temperaturu) i svi HTTP handler-i dele tu nit. Handler koji čeka (`await baza.query(...)`) ne smeta drugima. Handler koji **računa** sinhrono tri sekunde zaustavi sve: druge klijente, takt i svaki drugi zahtev.

Zato se u Node-u ne koriste sinhrone verzije I/O funkcija (`fs.readFileSync`) u handler-u, a dug račun ide u `worker_threads` ili poseban proces.

**Ključna ideja.** Handler koji čeka (`await`) ne smeta drugima. Handler koji sinhrono računa zaustavi ceo server.

**Pitanje 8.1**
> Server Kontrolne sobe ima `setInterval` koji svake sekunde povećava temperaturu. Neko doda rutu `GET /api/izvestaj` čiji handler sinhrono, petljom, računa izveštaj 5 sekundi. Dok se izveštaj računa, drugi student otvori `GET /api/soba`. Šta se dešava?

- A. `/api/soba` odgovori odmah, jer je to drugi zahtev. — *Ne drži. Pretpostavlja nit po zahtevu, kao u nekim Java ili PHP serverima. Node ima jednu nit za JavaScript.*
- B. `/api/soba` čeka do kraja izveštaja, a takt za to vreme ne povećava temperaturu. — **Tačno.** *Sinhrona petlja drži jedinu nit. Tajmer i novi zahtev čekaju u redu task-ova.*
- C. Server odbije `/api/soba` sa 503. — *Ne drži. Node ne odbija zahteve sam od sebe. Samo ih ne obrađuje dok je nit zauzeta.*

---

## 4. Pravilo za pitanja

Predlaže se da uđe u `teachingPattern.stepNote` i `docs/kurs.md`:

1. **Pitanje stoji samo.** Ako se pokaže bez teksta koraka, bez gradiva i bez prethodnog pitanja, student ima sve što mu treba. Kod o kome se pita je u samom pitanju. Situacija iz Kontrolne sobe je opisana u pitanju (koji server, koji status, koji klik).
2. **Bez upućivanja napolje.** Nema „ovo”, „ovaj primer”, „prethodni korak”, „kao gore”, „na času 4”. Ako pitanje zavisi od prethodnog, ponavlja njegov kod.
3. **Oznake u kodu nisu slova opcija.** Kod ispisuje reči (`"početak"`, `"tajmer"`) ili brojeve, nikad A, B, C, D.
4. **Svaka pogrešna opcija je pretpostavka koju student zaista ima.** `why` imenuje tu pretpostavku i kaže zašto ne drži. Ne ponavlja `promptAnalysis`.
5. **Nema reprodukcije.** Pitanje ne traži broj ili reč iz rečenice koja je upravo pročitana. Pita za ishod, uzrok ili posledicu promene.
6. **Izlaz je proveren.** Svaka pitalica-kod se pokrene, a očekivani izlaz se upiše u gradivo.

Pravila 1 do 3 mogu se proveriti testom nad `kurs.json` (na primer `test/samostalna-pitanja.test.mjs`). Test bi prijavio pitanje koje sadrži „ovo”, „ovaj”, „gore”, „prethodn”, ili pitanje koje pominje identifikator kog nema ni u pitanju ni u opcijama. Test nije deo ovog predloga.

---

## 5. Diskusija teme (35 min)

**Problem.**
> Klijent Kontrolne sobe ima ovaj kod:
> ```javascript
> try {
>   const response = await fetch("/api/soba");
>   const telo = await response.json();
>   displej.textContent = String(telo.temperatura);
> } catch {
>   displej.textContent = "Err";
> }
> ```
> Ventilator je iskopčan i server zato vraća `500` sa telom `{"greska":"ventilator nije priključen"}`. Šta displej pokaže?

- A. `Err`, jer je 500 greška, a greške idu u `catch`. — *Pretpostavka: fetch odbija Promise za svaki loš status.*
- B. `undefined`. fetch se ispuni, telo je ispravan JSON, ali nema polje `temperatura`. Kod nikad ne proverava `response.ok`. — **Tačno.**
- C. `Err`, jer `response.json()` ne može da parsira odgovor sa statusom 500. — *Pretpostavka: parsiranje zavisi od statusa. Telo je ispravan JSON.*
- D. Ostaje stara temperatura, jer greška ne menja DOM. — *Pretpostavka: dodela se preskače kad nešto nije u redu. Kod dodeljuje bez provere.*

Za fazu „Promena uslova”: isto pitanje kad je Node proces ugašen (tada je `Err` iz `catch`), i kad server vrati 200 sa telom `Internal error` (tada je `Err` iz `catch`, ali zbog `SyntaxError`).

**Rezerva.**
> Korisnik dva puta brzo klikne „Pročitaj”. Prvi zahtev se obrađuje 2 s, a drugi 0,5 s. Oba vrate 200, ali sa različitim temperaturama, 22 i 25. Funkcija `procitaj` nema proveru redosleda. Koja temperatura ostane na displeju i zašto?

**Izlaz.**
> Napiši jednu rečenicu: po čemu se u Network panelu i u kodu razlikuju „server je vratio 500” i „server je ugašen”?

---

## 6. Samostalno učenje

Postojećih osam `extraExamples` ostaje, uz izmene:

- Primeri sa izlazom `A B C D` prepisuju se na reči, po pravilu 3.
- „Event loop: microtask” i „Microtask pre timer-a” su isti primer. Jedan se zamenjuje pitanjem S2 ispod (tajmer zakazan unutar `then`).
- „Await i nastavak” i „await i nastavak” su isti primer. Jedan se zamenjuje pitanjem S3 ispod (`return` bez `await` u `try`).
- Dodaje se primer „ispravi grešku” za trku iz pitanja 7.1. Zadatak: dodaj proveru tako da ostane 25 °C.
- Dodaje se primer „predvidi” za `forEach` sa async callback-om, koji ne čeka:

  ```javascript
  const cekaj = (ms) => new Promise((r) => setTimeout(r, ms));
  [300, 100].forEach(async (ms) => { await cekaj(ms); console.log(ms); });
  console.log("gotovo");
  ```
  Izlaz: `gotovo`, `100`, `300`.

### Pitanja koja su izašla iz koraka

Ova četiri pitanja nisu stala u 8 koraka. Ostaju za samostalno učenje i kao rezerva nastavniku.

**Pitanje S1**
> Handler klika izvrši `promenaBoje()`, a zatim pokrene petlju koja tri sekunde računa nešto, bez `await`. Zašto korisnik ne vidi novu boju dok petlja ne završi?

- A. Zato što browser crta tek kad je call stack prazan i microtask red ispražnjen. Petlja drži stack zauzetim. — **Tačno.**
- B. Zato što je promena boje asinhrona i čeka svoj tajmer. — *Ne drži. Promena stila u DOM-u je sinhrona. Kasni samo crtanje.*
- C. Zato što petlja poništava promene DOM-a dok traje. — *Ne drži. Promena je u DOM-u. Ekran je samo još nije nacrtao.*

**Pitanje S2**
> ```javascript
> setTimeout(() => console.log("t1"), 0);
> Promise.resolve().then(() => {
>   console.log("p1");
>   setTimeout(() => console.log("t2"), 0);
> });
> Promise.resolve().then(() => console.log("p2"));
> console.log("s");
> ```
> Kojim redom se ispisuju oznake?

- A. s, p1, p2, t1, t2 — **Tačno.** *`t2` je zakazan tokom microtask-a i ulazi u red task-ova iza `t1`.*
- B. s, p1, t2, p2, t1 — *Ne drži. Pretpostavlja da tajmer zakazan unutar `then` preskače red.*
- C. s, t1, p1, p2, t2 — *Ne drži. `t1` je task i čeka da se microtask red isprazni.*

**Pitanje S3**
> ```javascript
> const neuspeh = () => Promise.reject(new Error("mreža"));
> async function procitaj() {
>   try {
>     return neuspeh();
>   } catch {
>     return "rezerva";
>   }
> }
> procitaj().then(
>   (v) => console.log("vrednost:", v),
>   (e) => console.log("odbijeno:", e.message),
> );
> ```
> Autor je očekivao „vrednost: rezerva”. Šta se ispisuje i koja izmena daje očekivano?

- A. „odbijeno: mreža”. Treba `return await neuspeh();`. — **Tačno.** *Bez `await` funkcija napušta `try` sa nerazrešenim Promise-om. Odbijanje stiže kasnije, van `try`.*
- B. „vrednost: rezerva”. Kod je ispravan. — *Ne drži. `try` hvata samo ono što se baci dok je izvršavanje u bloku.*
- C. „odbijeno: mreža”. Treba `catch (e)` umesto `catch`. — *Ne drži. Ime promenljive ne menja kada se greška desi.*

**Pitanje S4**
> Displej Kontrolne sobe piše `Err` i kad server vrati 500 i kad je proces ugašen. Student kaže: „Ista poruka, znači isti problem.” Zašto to ne drži?

- A. Zato što 500 znači da je server radio i odgovorio da posao nije uspeo, a ugašen proces ne odgovara uopšte. Prvi slučaj se popravlja u kodu servera, drugi pokretanjem procesa ili mreže. — **Tačno.**
- B. Drži. Kad je prikaz isti, uzrok je isti. — *Ne drži. Prikaz je izbor autora klijenta. Network panel i `console.warn` ih razlikuju.*
- C. Zato što 500 uvek znači grešku u klijentu. — *Ne drži. 5xx je greška na strani servera, 4xx greška zahteva.*

---

## 7. Šta se menja u `kurs.json`

- `topics[6].title`: „Asinhronost: event loop, async/await i neuspeh”.
- `topics[6].steps`: 13 koraka se zamenjuju sa 8 iz odeljka 3. Podnaslovi unutar koraka postaju pasusi istog `text`. Svaki korak ima `text`, `keyIdea`, `prompts` (sa kodom u samom pitanju) i, gde je naveden, mermaid crtež u `blocks`.
- `topics[6].problem`, `options`, `reserve`, `exit`: iz odeljka 5.
- `topics[6].subtitle` se razlikuje od `outcome`. Predlog: „Jedna nit, dva reda poslova i tri ishoda zahteva.”
- `topics[6].lessonTerms`: dodaju se Promise, `async`, microtask, task i `AbortSignal`. `await` ostaje. Takt ostaje.
- `topics[6].independentLearning.detailedMaterial`: usklađuje se sa redosledom celina.
- `kurs.en.json`: isti prevod posle prihvatanja.
- `teachingPattern.stepNote` i `docs/kurs.md`: pravilo iz odeljka 4.

Ako se `client/js/displej.js` menja (provera `response.ok`, `----` pre zahteva, provera redosleda), to je posebna izmena primera, ne ovog predloga.
