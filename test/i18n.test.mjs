import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import ts from "typescript";
import { jezikIz, procitajJezik, prevedi, promeniJezik, prevediGresku, recnici } from "../site/js/i18n.js";
import { KLJUC_STANJA, napraviStanje, izveziStanje, uveziStanje, normalizujStanje, postaviPodesavanje } from "../site/js/lokalno-stanje.js";
import { proveriSemu } from "../site/js/sema.js";
import { novaPitanja } from "../site/js/kviz-banka.js";

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
function memorija() {
  const mapa = new Map();
  return { getItem: k => mapa.get(k) ?? null, setItem: (k,v) => mapa.set(k,v), removeItem: k => mapa.delete(k) };
}

test("locale keys match and every translation keeps its placeholders", () => {
  assert.deepEqual(Object.keys(recnici.en).sort(), Object.keys(recnici.sr).sort());
  for (const [key, value] of Object.entries(recnici.en)) {
    assert.ok(value.trim(), key);
    const placeholders = s => (s.match(/\{\{\d+\}\}/g) || []).sort();
    assert.deepEqual(placeholders(value), placeholders(key), key);
    assert.equal(typeof recnici.sr[key], "string", key);
    assert.deepEqual(placeholders(recnici.sr[key]), placeholders(key), key);
  }
  assert.equal(prevedi("Korak {{0}} od {{1}}", [2, 8], "en"), "Step 2 of 8");
  assert.equal(prevedi("Korak {{0}} od {{1}}", [2, 8], "sr"), "Korak 2 od 8");
  assert.equal(prevedi("__proto__", [], "en"), "__proto__");
  assert.equal(prevediGresku("x nije definisano"), "x nije definisano");
  assert.equal(prevedi("Komentar: {{0}}", ["<script>{{1}}</script>"], "en"), "Comment: <script>{{1}}</script>");
});

test("locale defaults, saved settings, import/export and storage errors", () => {
  const storage = memorija();
  assert.equal(procitajJezik(storage), "sr");
  assert.equal(jezikIz("de"), "sr");
  const local = napraviStanje(storage);
  local.promeni(s => postaviPodesavanje(s, "jezik", "en"));
  assert.equal(procitajJezik(storage), "en");
  assert.equal(procitajJezik(storage, "?lang=sr"), "sr");
  assert.equal(procitajJezik(storage, "?lang=unknown"), "en");
  assert.equal(uveziStanje(izveziStanje(local.stanje())).stanje.podesavanja.jezik, "en");
  assert.equal(normalizujStanje({ podesavanja: { jezik: "bad" } }).podesavanja.jezik, "sr");
  assert.equal(procitajJezik({ getItem() { throw Error("blocked"); } }), "sr");
  storage.setItem(KLJUC_STANJA, "broken");
  assert.equal(procitajJezik(storage), "sr");
  local.obrisi();
  assert.equal(local.stanje().podesavanja.jezik, "sr");
});

test("switching locale preserves the location, progress, notes and editor copies", () => {
  const storage = memorija(), local = napraviStanje(storage);
  local.promeni(s => ({ ...s, napredak: { "3": { vidjeni: [0,2], poslednji: 2 } }, beleske: [{ tema: 3, korak: 2, naslov: "Note", komentar: "My text", izmenjeno: "2026-12-08T12:00:00.000Z" }] }));
  storage.setItem("radnaVerzija", "my code");
  const before = local.stanje(); let destination;
  promeniJezik("en", local, { href: "https://course.test/tema/3/k/3/deo/editor?edit=true#file", assign: x => { destination = x; } });
  const url = new URL(destination);
  assert.equal(url.pathname, "/tema/3/k/3/deo/editor");
  assert.equal(url.hash, "#file");
  assert.equal(url.searchParams.get("edit"), "true");
  assert.equal(url.searchParams.get("lang"), "en");
  assert.deepEqual(local.stanje().napredak, before.napredak);
  assert.deepEqual(local.stanje().beleske, before.beleske);
  assert.equal(storage.getItem("radnaVerzija"), "my code");
  const denied = napraviStanje({ getItem: () => null, setItem() { throw Error("full"); } });
  promeniJezik("en", denied, { href: "https://course.test/uvod", assign: x => { destination = x; } });
  assert.equal(denied.poslednjiUpisOk(), false);
  assert.equal(new URL(destination).searchParams.get("lang"), "en");
});

const sketchTranslations = new Map(read("./fixtures/localization-sketches.json").map(patch => ["$." + patch.path.join("."), patch]));
const structural = new Set("id key kind side form role background link image emblem path icon language snippetLanguage originalLanguage codeLanguage format exampleKind execution environment promptCheck applicationImpact applicationImpactText independentTasks fixCheck deferredAnswerText version revision level".split(" "));
const code = new Set(["code", "snippet", "fragment", "original", "expectedException"]);
function parity(sr, en, path = "$", parent = null, key = "") {
  assert.equal(typeof en, typeof sr, path);
  if (sketchTranslations.has(path)) {
    const patch = sketchTranslations.get(path);
    assert.equal(sr, patch.source, `${path}: reviewed source sketch changed`);
    assert.equal(en, patch.translation, `${path}: translated sketch differs`);
    assert.ok(patch.reason, path);
    return;
  }
  if (sr === null || typeof sr !== "object") {
    if (typeof sr !== "string" || structural.has(key) || code.has(key)) assert.deepEqual(en, sr, path);
    else {
      if (sr.trim()) assert.ok(en.trim(), path);
      const fragments = s => (s.match(/```[\s\S]*?```|`[^`\n]+`/g) || []).sort();
      assert.deepEqual(fragments(en), fragments(sr), `${path}: inline/fenced code`);
      if (key === "text" && ["kod", "mermaid", "struktura", "raspored"].includes(parent?.kind)) assert.equal(en, sr, path);
    }
    return;
  }
  assert.equal(Array.isArray(en), Array.isArray(sr), path);
  assert.deepEqual(Object.keys(en), Object.keys(sr), path);
  for (const k of Object.keys(sr)) parity(sr[k], en[k], `${path}.${k}`, sr, k);
}

test("English course passes the original schema with identical structure, IDs and executable code", () => {
  const sr = read("../kursevi/web_programiranje/kurs.json"), en = read("../kursevi/web_programiranje/kurs.en.json");
  const schema = read("../site/kurs.json.schema");
  assert.deepEqual(proveriSemu(schema, en).greske, []);
  parity(sr, en);
  assert.equal(en.title, "Web Programming");
  assert.equal(en.themeCount, 12);
  assert.equal(en.topics.length, sr.topics.length);
  for (let i = 0; i < en.topics.length; i++) {
    assert.notEqual(en.topics[i].title, sr.topics[i].title);
    assert.equal(en.topics[i].steps.length, sr.topics[i].steps.length);
  }
});

test("additional English quizzes retain question IDs, choices, grading and correction code", () => {
  const english = read("../site/locales/kviz.en.json");
  assert.equal(english.length, novaPitanja.length);
  for (let i = 0; i < english.length; i++) {
    const sr = novaPitanja[i], en = english[i];
    assert.deepEqual(Object.keys(en), Object.keys(sr), sr.id);
    for (const key of Object.keys(sr)) {
      if (["tekst", "analiza"].includes(key)) { assert.ok(en[key].length || !sr[key].length, sr.id); continue; }
      if (key === "opcije") {
        assert.equal(en.opcije.length, sr.opcije.length);
        sr.opcije.forEach((o, n) => { assert.equal(en.opcije[n].key, o.key); assert.equal(en.opcije[n].ok, o.ok); });
      } else assert.deepEqual(en[key], sr[key], `${sr.id}.${key}`);
    }
  }
});

// Inspect real translation calls, including interpolated messages, to prevent silent fallbacks.
test("every literal UI translation call has a Serbian and English key", () => {
  const directory = new URL("../site/js/", import.meta.url);
  for (const name of fs.readdirSync(directory, { recursive: true }).filter(n => n.endsWith(".js"))) {
    const text = fs.readFileSync(new URL(name, directory), "utf8");
    const source = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    function requireKey(key) {
      assert.ok(Object.hasOwn(recnici.sr, key), `${name}: missing Serbian key ${key}`);
      assert.ok(Object.hasOwn(recnici.en, key), `${name}: missing English key ${key}`);
    }
    function visit(node) {
      if (ts.isCallExpression(node) && ["t", "prevediTekst"].includes(node.expression.getText(source)) && ts.isStringLiteral(node.arguments[0])) requireKey(node.arguments[0].text);
      if (ts.isTaggedTemplateExpression(node) && ["t", "prevediTekst"].includes(node.tag.getText(source))) {
        const template = node.template;
        requireKey(ts.isNoSubstitutionTemplateLiteral(template) ? template.text : template.head.text + template.templateSpans.map((span, i) => `{{${i}}}` + span.literal.text).join(""));
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});

test("learner prose has no unchanged Serbian passages outside executable examples", () => {
  const sr = read("../kursevi/web_programiranje/kurs.json"), en = read("../kursevi/web_programiranje/kurs.en.json");
  const prose = new Set("institution institutionLine institutionSide title targetGroup name description goal expectations sentence foundationsNote firstPrerequisite stepNote pedagogicalNote integrationNotes introduction text why promptAnalysis prompt answer explanation detailedMaterial extraAnswer analysis keyIdea applicationRelation body question expectedResult correctAnswer workflow knowledgeBounds fixSuggestion comprehensionCheck changeAndVerify story snippetTitle problem assumption subtitle outcome exit prerequisite hint inCourse codeCheck independentLearning learningWithoutInstructor note editorExtraExamples timeAllocation noReact exitForm reserveNote label extra".split(" "));
  const serbian = /[čćšđž]|\b(?:nije|treba|korak|koji|kada|fajl|zahtev|odgovor|prikaz|pitanje|pretpostavka)\b/i;
  function inspect(a, b, path = "$", key = "", parent = {}) {
    if (Array.isArray(a)) { a.forEach((v,i) => inspect(v,b[i],`${path}.${i}`,key,parent)); return; }
    if (a && typeof a === "object") { for (const k in a) inspect(a[k],b[k],`${path}.${k}`,k,a); return; }
    if (typeof a !== "string" || !prose.has(key) || a !== b) return;
    if (key === "text" && (["kod", "struktura", "raspored", "mermaid", "dijagram"].includes(parent.kind) || parent.language && parent.language !== "text")) return;
    const text = a.replace(/```[\s\S]*?```|`[^`\n]+`/g, "").trim();
    if (/^[\w./-]+\.(?:html|css|js|mjs|ts|json|sql|md)$/.test(text) || /^(["\']).*\1$/.test(text)) return;
    if (/^(?:if|for|while)\s*\(/.test(text)) return;
    if (/^(?:async )?function\s|^(?:const|let|class|SELECT|CREATE|UPDATE)\s/.test(text)) return;
    assert.equal(serbian.test(text), false, `${path}: ${text.slice(0, 100)}`);
  }
  inspect(sr,en);
  const english = read("../site/locales/kviz.en.json");
  novaPitanja.forEach((q,i) => inspect(q,english[i],q.id));
});

test("static HTML text and accessibility labels have both locales", () => {
  const decode = text => text.replace(/&(?:amp|lt|gt|quot|apos|nbsp);/g, x => ({"&amp;":"&", "&lt;":"<", "&gt;":">", "&quot;":'"', "&apos;":"'", "&nbsp;":" "})[x]);
  for (const name of ["index.html", "studio.html"]) {
    const html = fs.readFileSync(new URL(`../site/${name}`, import.meta.url), "utf8").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
    const labels = [...html.matchAll(/>([^<>]+)</g)].map(m => decode(m[1].trim())).filter(s => /[A-Za-zčćšžđČĆŠŽĐ]/.test(s));
    labels.push(...[...html.matchAll(/(?:aria-label|placeholder|title|alt)="([^"]+)"/g)].map(m => decode(m[1])));
    for (const text of labels) for (const locale of ["sr", "en"]) assert.ok(Object.hasOwn(recnici[locale], text), `${name}: ${locale}: ${text}`);
  }
});
