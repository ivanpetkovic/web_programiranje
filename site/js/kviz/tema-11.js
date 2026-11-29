import { izbor } from "../kviz-oblik.js";

function kod(jezik, telo) {
  const linije = telo.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
  const uvlaka = linije
    .filter((linija) => linija.trim())
    .reduce((najmanje, linija) => Math.min(najmanje, linija.match(/^ */)[0].length), Infinity);
  const teloBez = linije.map((linija) => linija.slice(uvlaka)).join("\n");
  return "```" + jezik + "\n" + teloBez + "\n```";
}

export const pitanja = [
  izbor(11, 0, 1, "PUT `/api/ventilator` stiže sa cookie-jem `sesija=kljuc-posmatraca` i telom `{ \"ukljucen\": true, \"uloga\": \"operater\" }`. Po čemu kutija određuje ulogu?", [
    ["A", "Po polju `uloga` u telu, jer je poslato uz samu komandu.", false],
    ["B", "Po ključu iz cookie-ja i svojoj mapi; polje `uloga` u telu ništa ne odlučuje.", true],
    ["C", "Po tome koje je dugme bilo vidljivo na panelu kad je zahtev poslat.", false],
    ["D", "Po većem pravu od dva ponuđena, da operater ne bi bio odbijen.", false],
  ], "Telo piše klijent. Kutija veruje samo ključu koji sama poznaje i mapi koja taj ključ vezuje za ulogu, pa ova komanda dobija 403."),
  izbor(11, 0, 2, "Zašto su ključevi `kljuc-posmatraca` i `kljuc-operatera` upisani u kod prihvatljivi samo za demonstraciju?", [
    ["A", "Zato što browser ne može da sačuva cookie čija vrednost sadrži crticu.", false],
    ["B", "Zato što HttpOnly radi samo sa ključevima koji su brojevi.", false],
    ["C", "Zato što je ključ poznat svakome ko vidi kod; stvaran sistem sesiju pravi kao nasumičan token i čuva je na serveru.", true],
    ["D", "Zato što bi server morao da pošalje ime uloge u cookie-ju umesto ključa.", false],
  ], "Token sesije vredi onoliko koliko ga je teško pogoditi. Pripremljeni ključevi su tu da se tok vidi, ne da štite."),

  izbor(11, 1, 3, "Posle izbora operatera stranica izvrši `console.log(document.cookie)`. Kutija je postavila `Set-Cookie: sesija=kljuc-operatera; HttpOnly; Path=/; SameSite=Lax`. Šta se vidi u konzoli?", [
    ["A", "Ne vidi se `sesija`; HttpOnly ga krije od JS-a, a browser ga i dalje šalje uz zahteve ka kutiji.", true],
    ["B", "`sesija=kljuc-operatera`, jer je stranica sa istog origin-a.", false],
    ["C", "Reč `operater`, jer browser prevodi ključ u ulogu.", false],
    ["D", "Greška, jer stranica sa HttpOnly cookie-jem ne sme da pozove `console.log`.", false],
  ], "HttpOnly zabranjuje čitanje iz JavaScripta, ne slanje. Zato panel ne može da sazna ulogu iz cookie-ja, a kutija je i dalje dobija uz svaki zahtev."),
  izbor(11, 1, 4, "Koja tvrdnja o atributu HttpOnly je tačna?", [
    ["A", "Sprečava svaki XSS napad na stranicu.", false],
    ["B", "Šifruje vrednost cookie-ja, pa je server mora dešifrovati.", false],
    ["C", "Sprečava da tuđi sajt pošalje cookie uz svoj zahtev.", false],
    ["D", "Sprečava da skripta pročita vrednost cookie-ja, ali ne sprečava da browser pošalje cookie uz zahtev.", true],
  ], "HttpOnly pokriva jedan smer: čitanje iz JS-a. Automatsko slanje i cross-site zahtevi su drugi problemi."),

  izbor(11, 2, 5, [
    "Kutija drži mapu:",
    kod("js", `
    const ULOGA_PO_KLJUCU = new Map([
      ["kljuc-posmatraca", "posmatrac"],
      ["kljuc-operatera", "operater"],
    ]);
  `),
    "Komanda stiže sa cookie-jem `sesija=kljuc-izmisljen`. Šta vraća `ULOGA_PO_KLJUCU.get(kljuc)` i šta kutija odgovara?",
  ].join("\n\n"), [
    ["A", "`\"posmatrac\"`, pa kutija vraća 403.", false],
    ["B", "`undefined`, pa kutija zahtev tretira kao zahtev bez sesije i vraća 401.", true],
    ["C", "Baca izuzetak, pa kutija vraća 500.", false],
    ["D", "`\"operater\"`, jer je to poslednji unos u mapi.", false],
  ], "Nepoznat ključ nije uloga. `get` vraća `undefined`, a `odbijenaKomanda` za ključ koji mapa nema vraća 401, isto kao bez cookie-ja."),
  izbor(11, 2, 6, "Neko predloži: neka panel uz komandu šalje `{ \"uloga\": \"operater\" }`, pa kutiji više ne treba mapa. Šta je problem?", [
    ["A", "Telo bi bilo preveliko za PUT zahtev.", false],
    ["B", "JSON ne može da nosi string kao vrednost polja.", false],
    ["C", "Mapa je sporija od čitanja JSON-a, pa je predlog zapravo dobar.", false],
    ["D", "Telo piše klijent, pa bi svako sebi dao ulogu operatera; uloga mora da se izvede na serveru.", true],
  ], "Granica poverenja je kutija. Sve što stiže od klijenta, uključujući polje koje tvrdi ulogu, može biti napisano rukom."),

  izbor(11, 3, 7, "Bez cookie-ja stiže `GET /api/soba`, a ventilator je priključen. Šta kutija vraća po ugovoru sobe?", [
    ["A", "401, jer svaki zahtev ka kutiji traži sesiju.", false],
    ["B", "200 sa temperaturom i režimom, jer je čitanje sobe javno.", true],
    ["C", "403, jer zahtev nema ulogu operatera.", false],
    ["D", "400, jer GET bez cookie-ja nema telo.", false],
  ], "Ugovor kursa namerno pušta čitanje bez sesije. Sesiju traži komanda, ne čitanje."),
  izbor(11, 3, 8, "Zašto javno čitanje sobe nije opšte pravilo za svaki sistem?", [
    ["A", "Zato što HTTP zabranjuje cookie uz GET zahtev.", false],
    ["B", "Zato što GET nikada ne sme da traži sesiju.", false],
    ["C", "Zato što je javnost čitanja odluka ugovora; privatni uređaj bi tražio sesiju i za čitanje.", true],
    ["D", "Zato što čitanje uvek menja stanje, pa mora biti zaštićeno isto kao komanda.", false],
  ], "Šta je javno, odlučuje se po podacima. Bezbedna metoda kaže da GET ne menja stanje, ne da su podaci javni."),

  izbor(11, 4, 9, "Posmatrač nema dugme „Uključi”. Iz konzole na istoj stranici pošalje `fetch('/api/ventilator', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{\"ukljucen\":true}' })`. Šta treba da se desi?", [
    ["A", "Browser odbije zahtev, jer je dugme sakriveno.", false],
    ["B", "Kutija vrati 401, jer zahtev iz konzole ne nosi cookie.", false],
    ["C", "Kutija vrati 403 i režim ostane isti, jer uloga posmatrača nema pravo na komandu.", true],
    ["D", "Kutija vrati 200, jer zahtev dolazi sa iste stranice kao i panel.", false],
  ], "Zahtev sa istog origin-a nosi cookie posmatrača. Sakriveno dugme ne menja šta je poslato; odluku donosi provera uloge na kutiji."),
  izbor(11, 4, 10, "Kako proveriti da kontrola pristupa zaista postoji, a ne samo da je dugme sakriveno?", [
    ["A", "Poslati isti PUT mimo ekrana sa ključem posmatrača i očekivati 403.", true],
    ["B", "Proveriti u dev alatima da dugme ima `hidden`.", false],
    ["C", "Proveriti da je cookie postavljen sa HttpOnly.", false],
    ["D", "Osvežiti stranicu i proveriti da se dugme ne pojavljuje.", false],
  ], "Prikaz se proverava na ekranu, a pravo na zahtevu. Test zaštite je zahtev koji ekran ne bi poslao."),

  izbor(11, 5, 11, "Komanda stiže bez cookie-ja `sesija`, sa ispravnim telom `{ \"ukljucen\": true }`, a kabl je u kutiji. Koji status kutija vraća?", [
    ["A", "200, jer su telo i uređaj u redu.", false],
    ["B", "403, jer zahtev nema ulogu operatera.", false],
    ["C", "400, jer zahtev bez cookie-ja nije ispravan.", false],
    ["D", "401, jer nema predstavljene sesije.", true],
  ], "Prva provera je sesija. Ispravno telo ne pomaže zahtevu za koji kutija ne zna ko ga šalje."),
  izbor(11, 5, 12, "Šta 401 poručuje klijentu kutije?", [
    ["A", "Kutija ne prihvata nijedan predstavljen ključ; potrebna je važeća sesija.", true],
    ["B", "Ključ je poznat, ali uloga nema pravo na komandu.", false],
    ["C", "Telo komande ne poštuje ugovor.", false],
    ["D", "Ventilator nije priključen.", false],
  ], "401 je odgovor na pitanje „ko si”. Pitanje „šta smeš” dolazi tek posle njega, sa 403."),

  izbor(11, 6, 13, "Posmatrač pošalje ispravnu komandu `{ \"ukljucen\": true }`. Šta kutija vraća i šta se dešava sa režimom?", [
    ["A", "403, a režim se ipak promeni, jer je telo ispravno.", false],
    ["B", "401, jer posmatrač nema sesiju.", false],
    ["C", "403, a režim ostaje isti.", true],
    ["D", "200, jer cookie postoji.", false],
  ], "Odbijena komanda ne sme da ostavi trag u stanju. Provera uloge dolazi pre nego što se telo uopšte pročita."),
  izbor(11, 6, 14, "Koja razlika između 401 i 403 važi u kutiji?", [
    ["A", "401 je za GET, a 403 za PUT.", false],
    ["B", "403 znači da ruta ne postoji, a 401 da postoji.", false],
    ["C", "Nema razlike; oba kažu da je zahtev odbijen.", false],
    ["D", "401: nema prihvaćenog ključa; 403: ključ je poznat, ali uloga nema pravo na komandu.", true],
  ], "Dva statusa razdvajaju identitet od prava. Klijent iz njih zna da li treba da se prijavi ili da traži drugu ulogu."),

  izbor(11, 7, 15, "Posmatrač pošalje telo `{ \"ukljucen\": \"da\" }`. Koji status dobija?", [
    ["A", "400, jer `\"da\"` nije boolean.", false],
    ["B", "403, jer se uloga proverava pre tela.", true],
    ["C", "500, jer kutija ne ume da protumači `\"da\"`.", false],
    ["D", "200, jer `\"da\"` je truthy.", false],
  ], "Telo se gleda tek kad uloga prođe. Posmatrač ne saznaje ništa o pravilima tela komande koju ionako ne sme da pošalje."),
  izbor(11, 7, 16, "Operater pošalje telo `{ \"ukljucen\": \"da\" }`. Koji status dobija?", [
    ["A", "400, jer telo nije boolean režim.", true],
    ["B", "403, jer telo nije ispravno.", false],
    ["C", "200, jer je operater, pa se telo ne proverava.", false],
    ["D", "401, jer loše telo poništava sesiju.", false],
  ], "Uloga dozvoljava komandu, ali ne ispravlja telo. `teloJeRezim` traži tačno jedno polje `ukljucen` tipa boolean."),

  izbor(11, 8, 17, "Operater pošalje `{ \"ukljucen\": true }`, a ventilator nije priključen. Koji status dobija?", [
    ["A", "403, jer kutija ne veruje operateru dok je kabl izvučen.", false],
    ["B", "400, jer telo traži nemoguće stanje.", false],
    ["C", "500, jer pravo na komandu nije dokaz da je uređaj priključen.", true],
    ["D", "200, jer su uloga i telo ispravni.", false],
  ], "Provera uređaja dolazi posle uloge i tela. Svaki sloj odgovara za svoje: operater sme, telo je dobro, uređaj nije tu."),
  izbor(11, 8, 18, [
    "U `ventilator.js` stoji:",
    kod("js", `
    if (telo.ukljucen && !kontekst.state.prikljucen) {
      return { status: 500, body: { greska: "ventilator nije prikljucen" } };
    }
  `),
    "Operater pošalje `{ \"ukljucen\": false }` dok kabl nije priključen. Šta dobija?",
  ].join("\n\n"), [
    ["A", "500, jer kabl nije priključen.", false],
    ["B", "400, jer `false` nije dozvoljen režim.", false],
    ["C", "403, jer operater ne sme da gasi izvučen uređaj.", false],
    ["D", "200, jer uslov traži uključivanje, a isključivanje ne zavisi od kabla.", true],
  ], "Uslov ima dva dela. Prvi je `telo.ukljucen`, pa zahtev za isključivanje prolazi, a režim se upiše kao isključen."),

  izbor(11, 9, 19, "Cookie je postavljen sa `HttpOnly; SameSite=Lax`. Stranica sa drugog sajta pokuša da pošalje PUT ka kutiji. Koji atribut odlučuje da li će cookie krenuti uz taj zahtev?", [
    ["A", "SameSite, jer utiče na to da li browser priloži cookie uz cross-site zahtev.", true],
    ["B", "HttpOnly, jer krije cookie od JS-a tuđe stranice.", false],
    ["C", "Path=/, jer važi za sve putanje kutije.", false],
    ["D", "Nijedan; o tome odlučuje CORS na kutiji.", false],
  ], "HttpOnly štiti od čitanja, a CSRF je problem slanja. SameSite, CSRF token i provera porekla odgovaraju na to drugo pitanje."),
  izbor(11, 9, 20, "Koja tvrdnja o atributima cookie-ja je tačna?", [
    ["A", "HttpOnly sam rešava CSRF.", false],
    ["B", "Secure vezuje slanje cookie-ja za HTTPS; o ulozi korisnika ne govori ništa.", true],
    ["C", "SameSite krije vrednost cookie-ja od JavaScripta.", false],
    ["D", "CORS proverava da li je korisnik operater.", false],
  ], "Svaki atribut pokriva jedan smer: čitanje, kanal, cross-site slanje. Pravo na komandu i dalje proverava kutija."),

  izbor(11, 10, 21, "Operater pošalje `{ \"ukljucen\": true }`, kabl je u kutiji. Šta stiže kao odgovor?", [
    ["A", "200 sa temperaturom i režimom.", false],
    ["B", "204 bez tela.", false],
    ["C", "201, jer je napravljeno novo stanje.", false],
    ["D", "200 sa telom `{ \"ukljucen\": true }`.", true],
  ], "Odgovor na komandu nosi samo režim. Temperatura stiže čitanjem sobe, ne komandom."),
  izbor(11, 10, 22, "Kutija je na komandu vratila 200. Šta to potvrđuje?", [
    ["A", "Da se ventilator fizički okrenuo.", false],
    ["B", "Da je kutija prihvatila komandu i upisala režim u svoj model; fizičko izvršenje bi tražilo posebnu potvrdu.", true],
    ["C", "Da je temperatura u sobi pala.", false],
    ["D", "Da je posmatrač dobio pravo da komanduje.", false],
  ], "Status opisuje šta je server uradio. Uređaj bez povratne veze ne može da potvrdi da je komanda i izvršena."),

  izbor(11, 11, 23, "Skripta sa drugog origin-a pošalje GET `/api/soba`, a browser joj ne da da pročita odgovor. Šta to dokazuje?", [
    ["A", "Da kutija nije primila zahtev.", false],
    ["B", "Da korisnik nije operater.", false],
    ["C", "Da je kutija odgovorila sa 401.", false],
    ["D", "Samo da browser toj skripti nije dao telo; kutija je možda odgovorila, a curl bi isto telo pročitao.", true],
  ], "CORS je pravilo browsera o tome ko čita odgovor. Ne govori ništa o tome šta je server uradio ni ko je korisnik."),
  izbor(11, 11, 24, "Zašto CORS ne može da zameni proveru 401 i 403?", [
    ["A", "CORS sprovodi browser, a curl ili skripta van browsera ga ne poštuju; pravo mora da proveri server.", true],
    ["B", "Zato što CORS radi samo za GET zahteve.", false],
    ["C", "Zato što CORS važi samo kada je cookie HttpOnly.", false],
    ["D", "Može; dovoljno je zabraniti sve origin-e osim sopstvenog.", false],
  ], "Zaštita koju sprovodi klijent zavisi od klijenta. Kutija mora da kaže ne bez obzira na to ko je poslao zahtev."),

  izbor(11, 12, 25, "Zahtev nema cookie, telo je `{ \"ukljucen\": \"da\" }`, a kabl je izvučen. Koji status kutija vraća?", [
    ["A", "400, jer je telo neispravno.", false],
    ["B", "401, jer se sesija proverava prva.", true],
    ["C", "500, jer je kabl izvučen.", false],
    ["D", "403, jer zahtev nema ulogu.", false],
  ], "Kad zahtev ima više grešaka, red provera bira status: 401 → 403 → 400 → 500 → 200."),
  izbor(11, 12, 26, "Posmatrač pošalje `{ \"ukljucen\": \"da\" }` dok je kabl izvučen. Koji status kutija vraća?", [
    ["A", "403, jer posle prihvaćenog ključa uloga staje pre tela i kabla.", true],
    ["B", "400, jer je telo neispravno.", false],
    ["C", "500, jer je kabl izvučen.", false],
    ["D", "401, jer posmatrač nema sesiju.", false],
  ], "Ključ je poznat, pa 401 otpada. Uloga ne sme da komanduje, pa telo i kabl više nisu na redu."),

  izbor(11, 13, 27, [
    "Neko je promenio red na ruti:",
    kod("js", `
    app.put('/api/ventilator',
      express.json(),
      proveriTelo,
      imaSesiju,
      jeOperater,
      komanda,
    );
  `),
    "Zahtev bez cookie-ja sa telom `{ \"ukljucen\": \"da\" }` stiže na rutu. Koji status dobija?",
  ].join("\n\n"), [
    ["A", "401, jer Express uvek prvo proverava sesiju.", false],
    ["B", "403, jer zahtev nema ulogu.", false],
    ["C", "400, jer `proveriTelo` odgovori pre nego što `imaSesiju` dođe na red.", true],
    ["D", "500, jer je red middleware-a pogrešan.", false],
  ], "Red u listi je red provera. Pomeren red menja dijagnozu: klijent bez sesije sada saznaje pravila tela."),
  izbor(11, 13, 28, [
    "Middleware izgleda ovako:",
    kod("js", `
    function jeOperater(req, res, next) {
      if (req.uloga !== 'operater') {
        return res.status(403).json({ greska: 'posmatrac' });
      }
    }
  `),
    "Operater pošalje ispravnu komandu. Šta se desi?",
  ].join("\n\n"), [
    ["A", "Kutija vrati 200, jer je uloga operater.", false],
    ["B", "Kutija vrati 403, jer funkcija nema drugu granu.", false],
    ["C", "Express sam pozove `komanda`, jer je funkcija završila.", false],
    ["D", "Zahtev ostaje bez odgovora, jer funkcija niti pošalje odgovor niti pozove `next()`.", true],
  ], "Svaka karika ima dva izlaza: odgovori ili predaj dalje. Kad nema nijednog, klijent čeka."),
  izbor(11, 13, 29, "Šta se menja kad se provere komande zapišu kao Express middleware?", [
    ["A", "Statusi, jer svaki middleware uvodi svoj.", false],
    ["B", "Zapis provera; statusi, tela odgovora i `teloJeRezim` ostaju isti.", true],
    ["C", "`teloJeRezim` mora da se prepiše za Express.", false],
    ["D", "CORS preuzima proveru uloge.", false],
  ], "Okvir menja gde se provera poziva, ne šta API obećava. Ugovor i prava ostaju na kutiji."),
];
