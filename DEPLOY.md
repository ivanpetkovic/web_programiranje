# Javni preview (bez baze)

## GitHub Pages (staticki sajt na GitHub-u)

**GitHub ne hostuje Node proces** — Pages služi samo statičke fajlove. Workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) gradi `_site` skriptom [`scripts/prepare-github-pages.mjs`](scripts/prepare-github-pages.mjs) i objavljuje ga posle push-a na **`main`**.

Javna adresa (posle uključenog Pages-a u repo podešavanjima):

**https://ivanpetkovic.github.io/web_programiranje/**

Šta radi na Pages-u: čitanje časova (ugrađeni `kurs.json`), teme, rečnik (`kursevi/web_programiranje/GLOSSARY.md` kao `/pojmovnik`), ikonice.

Šta **ne** radi bez Node servera: `/api/*` (editor koji piše na disk, pregled sa Node modulima, primeri sa servera, sesija, baza). Za punu kontrolnu sobu koristi `npm start` ili Render ispod.

Ručna provera build-a:

```bash
node scripts/prepare-github-pages.mjs
# lokalno otvori _site/ preko statičkog servera (putanje su prefiks /web_programiranje/)
```

U **Settings → Pages** izaberi izvor **GitHub Actions** ako dashboard to traži.

---

## Javni sajt je samo za čitanje

Javna verzija ne sme da menja fajlove na serveru, stanje sobe ni bazu.

- **Render:** server odbija sa `403` svaki zahtev koji nije `GET` i ne otvara bazu. Zabranu uključuje `SAMO_CITANJE=1` iz `render.yaml`, a važi i bez nje, jer Render sam postavlja `RENDER`.
- **GitHub Pages:** servera nema, a klijent ne šalje izmene.

Lokalno (`npm start`) upis radi kao i do sada. Ako lokalni server treba da bude vidljiv drugima, pokreni ga sa `SAMO_CITANJE=1 npm start`.

---

Trajna adresa sa Node API-jem: **Render** (besplatan *Web Service*, `plan: free` u [`render.yaml`](render.yaml)).

## Render (Node + API, bez baze)

1. Uloguj se na [Render](https://dashboard.render.com/).
2. **New → Blueprint** → poveži repozitorijum `ivanpetkovic/web_programiranje`.
3. Render pročita `render.yaml` i napravi servis `web-programiranje`.
4. Javna adresa ovog repozitorijuma je **https://web-programiranje-agyv.onrender.com**. Render dodaje sufiks kad je ime servisa zauzeto, pa novi servis dobija drugu adresu; tačna stoji u dashboard-u.

Javni server ne otvara bazu, pa `BAZA` ne treba postavljati. Stanje je samo u memoriji.

Alternativa: [Deploy to Render](https://render.com/deploy?repo=https://github.com/ivanpetkovic/web_programiranje) (Blueprint mora biti na grani koju Render gradi, obično `main`).

### Automatski deploy iz agenta / CI

Ako dodaš [Render API key](https://dashboard.render.com/u/settings#api-keys) u Cursor **Environment secrets** kao `RENDER_API_KEY`, cloud agent može pokrenuti:

```bash
export PATH="$PATH:$HOME/.local/bin"
export RENDER_API_KEY=rnd_…
render workspace set --confirm   # jednom, interaktivno
render services create \
  --name web-programiranje \
  --type web_service \
  --repo https://github.com/ivanpetkovic/web_programiranje \
  --branch main \
  --runtime node \
  --build-command "npm ci" \
  --start-command "npm start" \
  --plan free \
  --confirm -o json
```

## Lokalno

```bash
npm ci && npm start
```

→ http://127.0.0.1:8787
