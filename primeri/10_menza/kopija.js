import { baza } from './baza.js';

baza.exec("VACUUM INTO 'kopija.db'"); // celovita kopija, i dok server radi
