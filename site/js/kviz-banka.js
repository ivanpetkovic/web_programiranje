import { jezik } from "./i18n.js";
import { pitanja as tema1 } from "./kviz/tema-1.js";
import { pitanja as tema2 } from "./kviz/tema-2.js";
import { pitanja as tema3 } from "./kviz/tema-3.js";
import { pitanja as tema4 } from "./kviz/tema-4.js";
import { pitanja as tema5 } from "./kviz/tema-5.js";
import { pitanja as tema6 } from "./kviz/tema-6.js";
import { pitanja as tema11 } from "./kviz/tema-11.js";

export const novaPitanja = jezik() === "en"
  ? (await import("../locales/kviz.en.json", { with: { type: "json" } })).default
  : [...tema1, ...tema2, ...tema3, ...tema4, ...tema5, ...tema6, ...tema11];
