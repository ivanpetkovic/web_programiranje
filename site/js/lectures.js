import { jezik } from "./i18n.js";
const { default: kursIzDatoteke } = jezik() === "en"
  ? await import("../../kursevi/web_programiranje/kurs.en.json", { with: { type: "json" } })
  : await import("../../kursevi/web_programiranje/kurs.json", { with: { type: "json" } });
import { izEngleskog } from "./kljucevi-kursa.js";

const KOREN_KURSA = new URL("../../kursevi/web_programiranje/", import.meta.url);

export function putanjaAseta(put) {
  if (!put) return "";
  if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(put)) return put;
  return new URL(put, KOREN_KURSA).href;
}

export const dokument = izEngleskog(kursIzDatoteke);

export function listaPitalica(korak) {
  if (Array.isArray(korak?.diskusija)) {
    return korak.diskusija.filter((blok) => blok?.vrsta === "pitanje").map((blok) => ({
      pitalica: blok.tekst || "",
      opcije: blok.oblik === "izbor" ? blok.opcije || [] : [],
      odgovor: blok.oblik === "izbor" ? "" : blok.odgovor || "",
      analiza: blok.analiza || "",
    }));
  }
  const izNiza = Array.isArray(korak.pitalice) ? korak.pitalice.filter((p) => p && (p.pitalica || (p.opcije || []).length)) : [];
  const izvor = izNiza.length
    ? izNiza
    : korak.pitalica || (korak.opcije || []).length
      ? [{ pitalica: korak.pitalica || "", opcije: korak.opcije || [], analizaPitalice: korak.analizaPitalice || korak.analiza || "" }]
      : [];
  return izvor.map((p) => ({
    pitalica: p.pitalica || "",
    opcije: p.opcije || [],
    odgovor: p.odgovor || "",
    analiza: p.analizaPitalice || p.analiza || "",
  }));
}

export function mapirajKorak(korak) {
  const pitalice = listaPitalica(korak);
  const prva = pitalice[0] || { pitalica: "", opcije: [], analiza: "" };
  return {
    putanja: korak.putanja,
    naslov: korak.naslov,
    nivo: korak.nivo,
    minuta: korak.minuta,
    primer: korak.tekst,
    tekst: korak.tekst,
    prica: korak.prica,
    objasnjenje: korak.kljucnaIdeja,
    kljucnaIdeja: korak.kljucnaIdeja,
    kod: korak.isecak,
    isecak: korak.isecak,
    isecakNaslov: korak.isecakNaslov,
    delic: korak.delic,
    original: korak.original ?? korak.delic,
    ugradjen: typeof korak.original === "string",
    pitalica: prva.pitalica,
    opcije: prva.opcije,
    pitalice,
    figura: korak.figura,
    tipPrimer: korak.tipPrimer,
    samostalniPrimer: korak.samostalniPrimer,
    dijagram: korak.dijagram,
    blokovi: korak.blokovi,
    diskusija: korak.diskusija,
    analiza: prva.analiza,
  };
}

function napraviLekcije(doc) {
  return doc.teme.map((tema, i) => ({
    n: i + 1,
    title: tema.naslov,
    ikona: tema.ikona || "",
    slika: tema.slika || "",
    outcome: tema.ishod,
    podnaslov: tema.podnaslov,
    minuta: tema.minuta,
    problem: tema.problem,
    pretpostavka: tema.pretpostavka,
    options: tema.options,
    rezerva: tema.rezerva,
    izlaz: tema.izlaz,
    overview: tema.overview,
    terms: tema.pojmoviCasa,
    steps: tema.steps.map(mapirajKorak),
  }));
}

export let lectures = napraviLekcije(dokument);

export function osveziLekcije() {
  lectures = napraviLekcije(dokument);
}

export function sirovaTema(brojTeme) {
  return dokument.teme[brojTeme - 1] || null;
}

export function siroviKorak(brojTeme, indeksKoraka) {
  const tema = sirovaTema(brojTeme);
  return tema?.steps[indeksKoraka] || null;
}

export function preduslovCasa(n) {
  if (n === 1) return dokument.preduslovPrve;
  return dokument.teme[n - 2]?.ishod || "";
}
