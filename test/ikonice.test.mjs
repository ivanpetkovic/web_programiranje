import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const css = fs.readFileSync(new URL("../site/css/site.css", import.meta.url), "utf8");
const pomocnik = fs.readFileSync(new URL("../site/js/ikonice.js", import.meta.url), "utf8");
const sprite = fs.readFileSync(new URL("../site/icons/sprite.svg", import.meta.url), "utf8");
const main = fs.readFileSync(new URL("../site/js/main.js", import.meta.url), "utf8");
const html = fs.readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
const izvor = `${main}\n${html}`;

test("pomoćnik crta currentColor preko use i ne vuče PNG", () => {
  assert.match(pomocnik, /createElementNS\([\s\S]*"use"\)/);
  assert.match(pomocnik, /color", "currentColor"/);
  assert.match(pomocnik, /aria-hidden", "true"/);
  assert.match(pomocnik, /if \(!ucitano\) return null/);
  assert.equal(pomocnik.includes("png_256_transparent"), false);
  assert.match(sprite, /stroke="currentColor"/);
  assert.equal(sprite.includes("png"), false);
  for (const ime of ["monitor", "server", "save", "refresh-cw", "pencil"]) {
    assert.match(sprite, new RegExp(`id="${ime}"[^>]*stroke="currentColor"`));
    assert.equal(sprite.includes(`${ime}.png`), false);
  }
});

test("ikonice Opcija i beleški postoje kao fajl i kao simbol", () => {
  const nove = ["settings", "a-large-small", "layers", "database", "upload", "download", "trash", "external-link", "book-open-text", "monitor-code", "sticky-note", "bookmark-filled", "undo-2", "redo-2", "plus", "list-plus", "x", "loader", "ellipsis"];
  for (const ime of nove) {
    const fajl = fs.readFileSync(new URL(`../site/icons/svg_currentColor/${ime}.svg`, import.meta.url), "utf8");
    assert.match(fajl, /viewBox="0 0 24 24"/);
    assert.match(fajl, /stroke="currentColor"/);
    assert.match(fajl, /stroke-width="1\.75"/);
    assert.equal(/png/i.test(fajl), false);
    assert.match(sprite, new RegExp(`<symbol id="${ime}" viewBox="0 0 24 24"[^>]*stroke="currentColor"[^>]*stroke-width="1\\.75"`));
  }
  const ispuna = sprite.slice(sprite.indexOf('id="bookmark-filled"'), sprite.indexOf("</symbol>", sprite.indexOf('id="bookmark-filled"')));
  assert.match(ispuna, /fill="currentColor"/);
});

test("natpis pretrage ostaje u polju i ne preklapa grb", () => {
  assert.match(html, /<label class="sr" for="q">Nađi pojam<\/label>/);
  const sr = css.slice(css.indexOf("\n.sr {"), css.indexOf("}", css.indexOf("\n.sr {")) + 1);
  assert.match(sr, /overflow:\s*hidden/);
  assert.match(sr, /clip-path:\s*inset\(50%\)/);
  assert.equal(/left:\s*-999px/.test(sr), false);
  assert.match(css, /\.skip\s*\{[^}]*left:\s*-999px/);
});

test("zaglavlje u jednom redu nosi ikonice i nema klizač tema", () => {
  const zaglavlje = html.slice(html.indexOf('<header class="top">'), html.indexOf("</header>"));
  const redosled = ['class="ustanova"', 'class="top-razdelnik"', 'id="naslov-kursa"', 'id="search-form"', 'id="pomoc"', 'id="kviz-dugme"', 'id="beleske-dugme"', 'id="opcije-dugme"', 'id="oznaka"'];
  const mesta = redosled.map((deo) => zaglavlje.indexOf(deo));
  assert.ok(mesta.every((m, i) => m > 0 && (i === 0 || m > mesta[i - 1])), JSON.stringify(mesta));
  assert.match(zaglavlje, /id="pomoc"[^>]*data-ikona="help-circle"/);
  assert.match(zaglavlje, /id="kviz-dugme"[\s\S]*?data-ikona="graduation-cap"/);
  assert.match(zaglavlje, /id="beleske-dugme"[\s\S]*?data-ikona="bookmark"[\s\S]*?data-ikona="chevron-down"[\s\S]*?<\/button>/);
  assert.match(zaglavlje, /id="kviz-dugme"[^>]*aria-expanded="false"/);
  assert.match(zaglavlje, /id="opcije-dugme"[^>]*aria-label="Opcije"[\s\S]*?data-ikona="settings"[\s\S]*?data-ikona="chevron-down"/);
  assert.equal(/id="opcije-dugme"[\s\S]*?<span>Opcije<\/span>/.test(zaglavlje), false);
  for (const staro of ['id="klizac"', 'id="natpis-teme"', 'id="prethodna-tema"', 'id="sledeca-tema"', 'id="sacuvaj-zaglavlje"', 'class="tema-meni"', 'id="font-kontrole"']) {
    assert.equal(html.includes(staro), false, staro);
  }
  for (const staro of ["#klizac", "#natpis-teme", "#prethodna-tema", "#sledeca-tema", "#sacuvaj-zaglavlje", "polozajiKlizaca"]) {
    assert.equal(main.includes(staro), false, staro);
  }
  const opcije = fs.readFileSync(new URL("../site/js/opcije.js", import.meta.url), "utf8");
  assert.match(opcije, /strelicom\("chevron-up"\)/);
  assert.match(opcije, /naZatvori: \(\) => strelicom\("chevron-down"\)/);
  const kviz = fs.readFileSync(new URL("../site/js/kviz.js", import.meta.url), "utf8");
  assert.match(kviz, /setAttribute\("aria-expanded", "true"\)/);
  assert.match(kviz, /setAttribute\("aria-expanded", "false"\)/);
  const mirovanje = css.slice(css.indexOf(".kviz-dugme, .beleske-dugme, .opcije-dugme {"), css.indexOf(".kviz-dugme {"));
  assert.match(mirovanje, /color:\s*var\(--ink\)/);
  assert.match(mirovanje, /background:\s*var\(--paper\)/);
  assert.match(mirovanje, /border:\s*1px solid var\(--line\)/);
  assert.equal(mirovanje.includes("var(--amber)"), false);
  assert.match(css, /\.opcije-dugme\[aria-expanded="true"\][\s\S]*?color:\s*var\(--amber\)/);
  assert.match(css, /\.opcije-dugme \{ width: 85px;/);
});

test("zaglavlje, spisak i kartica nose ikonice", () => {
  for (const ime of ["search", "chevron-left", "chevron-right", "bookmark", "help-circle", "book-open", "check-circle", "circle", "chevron-up", "chevron-down", "calendar-days", "clock"]) {
    assert.match(izvor, new RegExp(ime));
  }
  assert.match(html, /id="oznaka"/);
  assert.match(html, /id="grb"/);
  const zaglavlje = html.slice(html.indexOf('<header class="top">'), html.indexOf("</header>"));
  assert.equal(zaglavlje.includes("kurs-slika"), false);
  assert.equal(zaglavlje.includes("kurs-znak"), false);
  assert.equal(main.includes("dokument.slika"), false);
  assert.equal(main.includes("naslov-kursa-tekst"), false);
  assert.match(main, /dokument\.oznaka/);
  assert.match(main, /dokument\.grb/);
  const krug = main.slice(main.indexOf("function statusKrug"), main.indexOf("function napredakTeme"));
  assert.match(krug, /if \(gotova\) \{[\s\S]*?tema-status-gotova[\s\S]*?ikonica\("check"\)/);
  assert.match(krug, /else if \(tekuca\) status\.classList\.add\("tema-status-tekuca"\)/);
  assert.match(main, /statusKrug\(zavrsena, aktivna && !zavrsena\)/);
  assert.match(css, /\.tema-status-gotova\s*\{[^}]*background:/);
  assert.match(main, /otvoren \? "chevron-up" : "chevron-down"/);
  assert.equal(main.includes('kvaka.textContent'), false);
  assert.equal(main.includes("●"), false);
  assert.equal(main.includes("○"), false);
});

test("tabovi, traka i isečak zadržavaju natpise", () => {
  assert.match(main, /saIkonom\(document\.querySelector\("#tab-koraci"\), "file-text", t\("Gradivo"\)\)/);
  assert.match(main, /saIkonom\(document\.querySelector\("#tab-diskusija"\), "messages-square", t\("Diskusija"\)\)/);
  assert.match(main, /saIkonom\(document\.querySelector\("#tab-editor"\), "code-xml", t\("Editor"\)\)/);
  assert.equal(html.includes(">Koraci<"), false);
  assert.match(main, /ikonica\("chart-column"\)/);
  assert.match(main, /beleske\.poveziDugmeKoraka\(sacuvajKorak\)/);
  const beleske = fs.readFileSync(new URL("../site/js/beleske.js", import.meta.url), "utf8");
  assert.match(beleske, /slot\(ima \? "bookmark-filled" : "bookmark"\), el\("span", "", t\("Sačuvaj korak"\)\)/);
  assert.match(main, /okvir\.className = kljucna \? "kljucna" : "highlight"/);
  assert.match(main, /if \(!kljucna\) \{\s*const naslov = document\.createElement\("strong"\);/);
  assert.equal(main.includes('saIkonom(kljucnaNaslov, "lightbulb", "Ključna ideja")'), false);
  assert.equal(main.includes('saIkonom(naslov, "folder", fajl.ime)'), false);
  assert.equal(main.includes('natpisKopiranja("Kopiraj")'), false);
  assert.equal(main.includes("putanja-koraka"), false);
  assert.equal(main.includes("function nacrtajFajl"), false);
  assert.match(main, /const izvorKoraka = sirovi \|\| korak;\s*const lista = blokoviKoraka\(izvorKoraka,/);
  assert.match(main, /ikonica\("file-text"\)/);
  assert.match(main, /ikonica\("chevron-left"\)/);
  assert.match(main, /ikonica\("chevron-right"\)/);
});

test("obrazloženje pitanja nosi knjigu i podebljan natpis", () => {
  const prikaz = main.slice(main.indexOf("function prikazPitanja"), main.indexOf("function prikazDodatnog"));
  assert.match(prikaz, /saIkonom\(natpis, "book-open", ""\)/);
  assert.match(prikaz, /createElement\("strong"\)/);
  assert.match(prikaz, /rec\.textContent = t\("Obrazloženje"\)/);
  assert.match(css, /\.odgovor-tekst \.obrazlozenje-natpis\s*\{[^}]*font-weight:\s*700/);
  assert.match(css, /\.odgovor-tekst \.obrazlozenje-natpis \.ikona/);
});

test("dodatno pitanje nosi question-plus i uvučeno je", () => {
  const dodatnoPitanje = main.slice(main.indexOf("function prikazDodatnog"), main.indexOf("function teloSekcije"));
  assert.match(dodatnoPitanje, /ikonica\("question-plus"\)/);
  assert.equal(dodatnoPitanje.includes('ikonica("question")'), false);
  assert.match(dodatnoPitanje, /pitanje-dodatno/);
  const dodatnaIkona = fs.readFileSync(new URL("../site/icons/svg_currentColor/question-plus.svg", import.meta.url), "utf8");
  assert.match(dodatnaIkona, /viewBox="0 0 24 24"/);
  assert.match(dodatnaIkona, /stroke="currentColor"/);
  assert.match(dodatnaIkona, /stroke-width="1\.75"/);
  assert.equal(/png/i.test(dodatnaIkona), false);
  assert.match(sprite, /<symbol id="question-plus" viewBox="0 0 24 24"[^>]*stroke="currentColor"[^>]*stroke-width="1\.75"/);
  assert.match(css, /\.pitanje-dodatno\s*\{[^}]*border-left:/);
});

test("pitanje, stablo, olovka i panel", () => {
  assert.match(main, /omotZnaka\.className = "pitanje-znak"/);
  assert.match(main, /ikonica\("question"\)/);
  assert.match(main, /okidac\.className = "pitanje-okidac"/);
  assert.match(main, /ikonica\("lightbulb"\)/);
  assert.match(main, /e\.target\.closest\("\.pojam-crta"\)/);
  assert.equal(main.includes("natpisPitalice"), false);
  assert.equal(main.includes("pitalica-samo-ikona"), false);
  assert.match(css, /\.pitanje-red\.otkriva/);
  assert.match(css, /\.pitanje-okidac/);
  assert.equal(main.includes("Obrazloženje je otvoreno"), false);
  assert.match(main, /const mozeOtvoriti = izbor \? true : Boolean\(odgovor \|\| blok\.analiza\)/);
  assert.match(main, /if \(otkriveno && opt\.ok\) return ikonica\("check-circle"\)/);
  assert.match(main, /if \(!otkriveno && opt\.key === izabran\) return ikonica\("circle-dot"\)/);
  assert.match(main, /return ikonica\("circle"\)/);
  assert.match(main, /ikonica\("folder"\)/);
  assert.match(main, /ikonica\("file-text"\)/);
  assert.equal(main.includes("ikonaVerzije"), false);
  assert.match(html, /<div class="putanja-red">\s*<span id="putanja">[^<]*<\/span>\s*<p id="editor-napomena" hidden><\/p>\s*<\/div>/);
  assert.match(html, /data-ikona="monitor">Klijent/);
  assert.match(html, /data-ikona="server">Server/);
  assert.match(html, /id="ucitaj" data-ikona="folder">Učitaj/);
  assert.match(html, /id="sacuvaj-radnu" data-ikona="save">Sačuvaj/);
  assert.match(html, /id="resetuj" data-ikona="refresh-cw">Resetuj/);
  assert.match(html, />Fajlovi</);
  assert.match(html, /id="sklopi-stablo"[^>]*aria-expanded="true"[^>]*aria-controls="tree"[^>]*data-ikona="panel-left"/);
  assert.match(main, /classList\.toggle\("sklopljeno", sklopljeno\)/);
  assert.match(main, /postaviPodesavanje\(stanje, "stabloSklopljeno", sklopljeno\)/);
  assert.match(html, /<h2>Pregled<\/h2>/);
  assert.match(html, /<p id="pregled-adresa"><\/p>/);
  assert.match(main, /adresaPregleda\(location\.origin/);
  assert.match(main, /serverTabVidljiv\(cas\)/);
  assert.match(main, /saIkonom\(sviKoraci, "menu", t\("Svi koraci"\)\)/);
  assert.equal(html.includes('id="mrvice"'), false);
  assert.equal(html.includes('id="podnaslov-casa"'), false);
  assert.equal(html.includes('id="preduslov"'), false);
  assert.equal(main.includes("Preduslov:"), false);
  const osvezi = main.slice(main.indexOf("function osveziPregled"), main.indexOf("function connectDovod"));
  assert.match(osvezi, /primeniDogadaj\(\{ tip: "zivo" \}\)/);
  assert.equal(osvezi.includes("location.reload"), false);
  assert.match(html, /id="procitaj"/);
  assert.equal(main.includes("procitaj.append(ikonica"), false);
  assert.equal(main.includes("prekidac.append(ikonica"), false);
  assert.equal(html.includes('id="sledeci" class="hod-koraka"'), false);
});

test("ponovi pitanja nema ikonicu", () => {
  const crtez = main.slice(main.indexOf("ponovi.id"), main.indexOf("ponovi.addEventListener"));
  assert.match(crtez, /ponovi\.textContent = t\("Ponovi pitanja"\)/);
  assert.equal(crtez.includes("saIkonom"), false);
  assert.equal(crtez.includes("refresh-cw"), false);
  assert.equal(crtez.includes("ikonica"), false);
});
