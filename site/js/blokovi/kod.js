import { t } from "../i18n.js";
import { Blok } from "./blok.js";
import { naslovPodebljan, ograda, procitajOgradu } from "./md.js";

// Gde se kod izvršava: oznaka i ikonica uz naslov isečka.
export const STRANE_KODA = {
  server: { ikona: "server", natpis: "Server" },
  browser: { ikona: "monitor", natpis: "Browser" },
};

export function stranaKoda(blok) {
  const strana = String(blok?.strana || "");
  return Object.hasOwn(STRANE_KODA, strana) ? strana : "";
}

function razdvojiStranu(naslov) {
  for (const [strana, { natpis }] of Object.entries(STRANE_KODA)) {
    const prefiks = `${natpis}: `;
    if (naslov.startsWith(prefiks)) return { strana, naslov: naslov.slice(prefiks.length) };
    if (naslov === natpis) return { strana, naslov: "" };
  }
  return { strana: "", naslov };
}

export function naslovKoda(blok) {
  const naslov = String(blok?.naslov || "").trim();
  if (!naslov || naslov === "Mali eksperiment") return "";
  return naslov;
}

export class Kod extends Blok {
  static vrsta = "kod";

  static prepoznaje(markdown) {
    const ogradaBloka = procitajOgradu(markdown);
    return Boolean(ogradaBloka) && ogradaBloka.jezik !== "mermaid" && ogradaBloka.jezik !== "struktura";
  }

  static uvoz(markdown) {
    const ogradaBloka = procitajOgradu(markdown);
    const podaci = {
      vrsta: "kod",
      tekst: ogradaBloka?.telo || "",
      jezik: ogradaBloka?.jezik || "text",
    };
    const { strana, naslov } = razdvojiStranu(naslovPodebljan(ogradaBloka?.pre || ""));
    if (naslov) podaci.naslov = naslov;
    if (strana) podaci.strana = strana;
    return new this(podaci);
  }

  naslovZaIzvoz() {
    const naslov = naslovKoda(this.podaci);
    const strana = stranaKoda(this.podaci);
    if (!strana) return naslov;
    const natpis = STRANE_KODA[strana].natpis;
    return naslov ? `${natpis}: ${naslov}` : natpis;
  }

  izvoz() {
    const tekst = String(this.podaci.tekst ?? "");
    if (!tekst.trim()) return "";
    const telo = ograda(this.podaci.jezik || "", tekst);
    const naslov = this.naslovZaIzvoz();
    return naslov ? `**${naslov.replace(/\*/g, "")}**\n\n${telo}` : telo;
  }

  natpis() {
    return this.naslovZaIzvoz() || t("Kod");
  }

  ikona() {
    const strana = stranaKoda(this.podaci);
    return strana ? STRANE_KODA[strana].ikona : "code-xml";
  }

  static meni() {
    return [{ vrsta: "kod", natpis: t("Kod"), ikona: "code-xml", polja: { jezik: "text" } }];
  }
}
