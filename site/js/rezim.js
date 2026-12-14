// Javna verzija sajta nosi <meta name="rezim-sajta">. Bez oznake sajt radi lokalno i sme da piše.
// "citanje": server postoji, ali odbija svaku izmenu. "staticki": servera nema (GitHub Pages).
const oznaka = globalThis.document?.querySelector?.('meta[name="rezim-sajta"]')?.content || "";

export const samoCitanje = oznaka !== "";
export const bezServera = oznaka === "staticki";
