function teloJeRezim(telo) {
  if (!telo || typeof telo !== "object" || Array.isArray(telo)) return false;
  const kljucevi = Object.keys(telo);
  return typeof telo.ukljucen === "boolean" && kljucevi.every((kljuc) => kljuc === "ukljucen");
}

function nazivKomande(ukljucen) {
  if (ukljucen) return "ukljuci";
  return "iskljuci";
}

function upisiCelinu(baza, ukljucen) {
  baza.exec("BEGIN");
  try {
    baza.prepare("UPDATE ventilator SET ukljucen = ? WHERE id = 1").run(Number(ukljucen));
    baza.prepare("INSERT INTO istorija (komanda) VALUES (?)").run(nazivKomande(ukljucen));
    baza.exec("COMMIT");
    return null;
  } catch {
    baza.exec("ROLLBACK");
    return { status: 500, body: { greska: "celina nije upisana" } };
  }
}

async function komanda(kontekst, telo) {
  if (!teloJeRezim(telo)) return { status: 400, body: { greska: "telo nije boolean rezim" } };
  if (telo.ukljucen && !kontekst.state.prikljucen) {
    return { status: 500, body: { greska: "ventilator nije prikljucen" } };
  }
  if (kontekst.state.baza) {
    if (!kontekst.db) return { status: 503, body: { greska: "baza nije pokrenuta" } };
    const greskaUpisa = upisiCelinu(kontekst.db, telo.ukljucen);
    if (greskaUpisa) return greskaUpisa;
  }
  kontekst.state.ukljucen = telo.ukljucen;
  return { status: 200, body: { ukljucen: kontekst.state.ukljucen } };
}

module.exports = { komanda };
