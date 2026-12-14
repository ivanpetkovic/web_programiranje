import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import test from "node:test";

test("prepare-github-pages pravi artifact sa prefiksom repoa", async () => {
  const root = process.cwd();
  execFileSync(process.execPath, ["scripts/prepare-github-pages.mjs"], {
    cwd: root,
    env: { ...process.env, PAGES_REPO_NAME: "web_programiranje" },
  });
  const index = fs.readFileSync(path.join(root, "_site/index.html"), "utf8");
  assert.match(index, /\/web_programiranje\/css\/site\.css/);
  assert.ok(fs.existsSync(path.join(root, "_site/pojmovnik")));
  assert.ok(fs.existsSync(path.join(root, "_site/client/css/soba.css")));
  for (const name of ["index.html", "404.html", "studio.html"]) {
    assert.match(fs.readFileSync(path.join(root, "_site", name), "utf8"), /<meta name="rezim-sajta" content="staticki" \/>/, name);
  }
  for (const name of ["kurs.json", "kurs.en.json"]) assert.ok(fs.existsSync(path.join(root, "_site", name)), name);
  for (const name of ["css/site.css", "client/css/soba.css"]) {
    const css = fs.readFileSync(path.join(root, "_site", name), "utf8");
    const font = css.match(/url\("([^"]*digital-7[^"]*)"\)/)[1];
    assert.ok(font.startsWith("/web_programiranje/client/assets/"), `${name}: ${font}`);
    assert.ok(fs.existsSync(path.join(root, "_site", decodeURIComponent(font.slice("/web_programiranje/".length)))), font);
  }
  const importMap = JSON.parse(index.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for (const address of Object.values(importMap.imports)) {
    assert.ok(address.startsWith("/web_programiranje/vendor/"), address);
    assert.ok(fs.existsSync(path.join(root, "_site", address.slice("/web_programiranje/".length))), address);
  }
  const lectureModule = fs.readFileSync(path.join(root, "_site/js/lectures.js"), "utf8");
  assert.match(lectureModule, /"\/web_programiranje\/kursevi\/web_programiranje\/kurs\.en\.json"/);
  assert.equal(lectureModule.includes('"../../kursevi/'), false);
  assert.ok(fs.existsSync(path.join(root, "_site/kursevi/web_programiranje/kurs.en.json")));
  assert.ok(fs.existsSync(path.join(root, "_site/locales/kviz.en.json")));
  assert.ok(fs.existsSync(path.join(root, "_site/pojmovnik.en")));
  for (const name of ["kurs.json", "kurs.en.json"]) {
    const original = JSON.parse(fs.readFileSync(path.join(root, "kursevi/web_programiranje", name), "utf8"));
    const built = JSON.parse(fs.readFileSync(path.join(root, "_site/kursevi/web_programiranje", name), "utf8"));
    // Only absolute asset paths gain the Pages prefix; examples stay byte-identical.
    function removePrefix(node) {
      if (!node || typeof node !== "object") return;
      for (const [key, value] of Object.entries(node)) {
        if (["image", "emblem"].includes(key) && typeof value === "string") node[key] = value.replace(/^\/web_programiranje(?=\/)/, "");
        else removePrefix(value);
      }
    }
    removePrefix(built);
    assert.deepEqual(built, original, name);
  }
  for (const name of ["highlight/highlight.js", "mermaid/mermaid.js", "codemirror/codemirror.js"]) {
    assert.deepEqual(fs.readFileSync(path.join(root, "_site/vendor", name)), fs.readFileSync(path.join(root, "site/vendor", name)), name);
  }
  for (const name of ["sr.json", "en.json", "kviz.en.json"]) {
    assert.deepEqual(fs.readFileSync(path.join(root, "_site/locales", name)), fs.readFileSync(path.join(root, "site/locales", name)), name);
  }
  for (const name of ["js/main.js", "js/figura.js", "vendor/highlight/highlight.js", "vendor/mermaid/mermaid.js"]) {
    execFileSync(process.execPath, ["--check", path.join(root, "_site", name)]);
  }
  const address = await import(new URL("../_site/js/adresa.js", import.meta.url));
  assert.equal(address.sastaviMesto({ cas: 2, korak: 0, deo: "koraci" }), "/tema/2/k/1/deo/gradivo");
  fs.rmSync(path.join(root, "_site"), { recursive: true, force: true });
});
