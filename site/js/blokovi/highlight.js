import { t } from "../i18n.js";
import { Blok } from "./blok.js";
import { citat, naslovITelo, odzastitiOgrade, skiniCitat } from "./md.js";

export class Highlight extends Blok {
  static vrsta = "highlight";

  static prepoznaje(markdown) {
    const linije = String(markdown ?? "").split("\n").filter((linija) => linija.trim());
    return linije.length > 0 && linije.every((linija) => linija.startsWith(">"));
  }

  static uvoz(markdown) {
    const { naslov, telo } = naslovITelo(skiniCitat(markdown));
    const podaci = { vrsta: "highlight", tekst: odzastitiOgrade(telo) };
    if (["Ključna ideja", "Key idea"].includes(naslov)) podaci.uloga = "kljucna";
    else {
      podaci.uloga = "obicna";
      if (naslov) podaci.naslov = naslov;
    }
    return new this(podaci);
  }

  izvoz() {
    const tekst = String(this.podaci.tekst ?? "");
    if (!tekst.trim()) return "";
    const naslov = this.podaci.uloga === "kljucna" ? t("Ključna ideja") : this.podaci.naslov || t("Napomena");
    return citat(naslov, tekst);
  }

  natpis() {
    if (this.podaci.uloga === "kljucna") return t("Ključna ideja");
    return this.podaci.naslov || t("Highlight");
  }

  ikona() {
    return this.podaci.uloga === "kljucna" ? "lightbulb" : "callout";
  }

  static meni() {
    return [
      { vrsta: "highlight", natpis: t("Highlight"), ikona: "callout", polja: { uloga: "obicna", naslov: t("Napomena") } },
      { vrsta: "highlight", natpis: t("Ključna ideja"), ikona: "lightbulb", polja: { uloga: "kljucna" } },
    ];
  }
}
