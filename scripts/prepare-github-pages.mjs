#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = process.cwd();
const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1] || process.env.PAGES_REPO_NAME || "web_programiranje";
const base = `/${repoName.replace(/^\/+|\/+$/g, "")}`;
const outDir = path.join(root, "_site");

function prefixUrl(value) {
  if (value.startsWith(`${base}/`)) return value;
  if (value.startsWith("../../kursevi/")) return `${base}/kursevi/${value.slice("../../kursevi/".length)}`;
  // A slash used as a separator or regular-expression delimiter is not a URL.
  return /^\/(?:api|client|kursevi|icons|vendor|css|js|fonts|studio|uvod|tema|recnik|kurs|dovod|pojmovnik)(?=[/.?"'`]|$)/.test(value) ? base + value : value;
}

function javascriptUrl(value) {
  // The address model returns routes relative to the site root; main.js adds base.
  if (/^\/(?:tema|uvod|studio)(?=[/?#]|$)/.test(value)) return value;
  return prefixUrl(value);
}

function markupPaths(text) {
  return text.replace(/\b(src|href|action|xlink:href)=(['"])(\/[^'"\s<>]*)\2/g, (_, name, quote, value) => `${name}=${quote}${prefixUrl(value)}${quote}`);
}

function htmlPaths(text) {
  text = markupPaths(text);
  return text.replace(/(<script\b[^>]*type=["']importmap["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (_, open, body, close) => {
    const map = JSON.parse(body);
    const imports = values => Object.fromEntries(Object.entries(values || {}).map(([key, value]) => [key, typeof value === "string" ? prefixUrl(value) : value]));
    if (map.imports) map.imports = imports(map.imports);
    if (map.scopes) map.scopes = Object.fromEntries(Object.entries(map.scopes).map(([scope, values]) => [prefixUrl(scope), imports(values)]));
    return open + "\n" + JSON.stringify(map, null, 2) + "\n" + close;
  });
}

function cssPaths(text) {
  // A quoted address may contain parentheses, as in "digital-7%20(mono).ttf".
  return text.replace(/url\(\s*(?:(['"])(\/[^'"\n]*)\1|(\/[^)'"\s]*))\s*\)/g, (_, quote = "", quoted, bare) => `url(${quote}${prefixUrl(quoted ?? bare)}${quote})`);
}

function javascriptPaths(text, filename) {
  const source = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const edits = [];
  function visit(node) {
    if (ts.isStringLiteral(node)) {
      const value = markupPaths(javascriptUrl(node.text));
      if (value !== node.text) edits.push({ start: node.getStart(source), end: node.end, value: JSON.stringify(value) });
    } else if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const start = node.getStart(source);
      let raw = text.slice(start, node.end);
      const prefixed = javascriptUrl(node.text);
      if (prefixed !== node.text) {
        const removed = node.text.startsWith("../../kursevi/") ? "../../kursevi/" : "";
        const added = removed ? `${base}/kursevi/` : base;
        raw = raw.slice(0, 1) + added + raw.slice(1 + removed.length);
      }
      raw = markupPaths(raw);
      if (raw !== text.slice(start, node.end)) edits.push({ start, end: node.end, value: raw });
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  for (const edit of edits.sort((a,b) => b.start - a.start)) text = text.slice(0, edit.start) + edit.value + text.slice(edit.end);
  return text;
}

function copyTree(src, dest, { rewrite = false } = {}) {
  fs.mkdirSync(dest, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, ent.name), to = path.join(dest, ent.name);
    if (ent.isDirectory()) {
      // Vendor bundles contain their own parsers, regexes and embedded source.
      copyTree(from, to, { rewrite: rewrite && ent.name !== "vendor" });
      continue;
    }
    const ext = path.extname(ent.name);
    if (!rewrite || ![".html", ".css", ".js", ".mjs", ".svg"].includes(ext)) {
      fs.copyFileSync(from, to);
      continue;
    }
    let text = fs.readFileSync(from, "utf8");
    if (ext === ".js" || ext === ".mjs") text = javascriptPaths(text, from);
    else if (ext === ".css") text = cssPaths(text);
    else text = ext === ".html" ? htmlPaths(text) : markupPaths(text);
    fs.writeFileSync(to, text);
  }
}

fs.rmSync(outDir, { recursive: true, force: true });
copyTree(path.join(root, "site"), outDir, { rewrite: true });
copyTree(path.join(root, "kursevi"), path.join(outDir, "kursevi"));
// Rewrite asset references only; executable examples in course JSON stay intact.
for (const name of ["kurs.json", "kurs.en.json"]) {
  const file = path.join(outDir, "kursevi", "web_programiranje", name);
  const course = JSON.parse(fs.readFileSync(file, "utf8"));
  function assets(node) {
    if (!node || typeof node !== "object") return;
    for (const [key, value] of Object.entries(node)) {
      if (["image", "emblem"].includes(key) && typeof value === "string" && value.startsWith("/")) node[key] = prefixUrl(value);
      else assets(value);
    }
  }
  assets(course);
  fs.writeFileSync(file, JSON.stringify(course, null, 2) + "\n");
  // Studio reads the course from the site root, as on the Node server.
  fs.copyFileSync(file, path.join(outDir, name));
}
copyTree(path.join(root, "client"), path.join(outDir, "client"), { rewrite: true });
fs.copyFileSync(path.join(root, "kursevi", "web_programiranje", "GLOSSARY.md"), path.join(outDir, "pojmovnik"));
fs.copyFileSync(path.join(root, "kursevi", "web_programiranje", "GLOSSARY.en.md"), path.join(outDir, "pojmovnik.en"));
// There is no server behind Pages: the client must not send state changes or wait for live data.
for (const name of ["index.html", "studio.html"]) {
  const file = path.join(outDir, name);
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes("<head>")) throw new Error(`${name}: missing <head>`);
  fs.writeFileSync(file, html.replace("<head>", '<head>\n    <meta name="rezim-sajta" content="staticki" />'));
}
fs.copyFileSync(path.join(outDir, "index.html"), path.join(outDir, "404.html"));
fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
console.log(`GitHub Pages artifact: ${outDir} (base ${base})`);
