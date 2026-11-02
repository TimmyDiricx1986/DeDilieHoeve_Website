# De Dilie Hoeve — website

Statische website voor [dediliehoeve.be](https://www.dediliehoeve.be), gehost op Render via GitHub.
Geen build-stap nodig: gewoon HTML, CSS en een klein beetje JavaScript.

## Wat staat waar

| Map / bestand | Inhoud |
|---|---|
| `index.html` | Startpagina ("Ons verhaal") |
| `boeken/` | Diensten en online boeken (Cal.com) |
| `blog/` | Blogoverzicht en de 5 artikels |
| `privacybeleid/`, `algemene-voorwaarden/`, `terugbetaalbeleid/`, `toegankelijkheid/` | Juridische pagina's |
| `assets/style.css` | Volledige opmaak (kleuren bovenaan in `:root`) |
| `assets/site.js` | Menu op gsm + koppeling met Cal.com (**instellingen bovenaan**) |
| `render.yaml` | Instellingen voor Render, incl. doorverwijzingen van de oude Wix-adressen |
| `scripts/` en `.github/` | Eenmalig hulpmiddel om de afbeeldingen van Wix over te halen |

## Overzetten van Wix naar Render — stappenplan

### 1. Zet de code op GitHub
1. Maak op GitHub een nieuwe repository, bv. `dediliehoeve-website`.
2. Upload de inhoud van deze map (via *Add file → Upload files* of met `git push`).

### 2. Haal de afbeeldingen van Wix over (vóór je Wix opzegt!)
De afbeeldingen staan nu nog op de servers van Wix. Kopieer ze één keer naar je eigen repository:
1. Ga in je GitHub-repository naar **Actions**.
2. Kies **Afbeeldingen van Wix ophalen** → **Run workflow**.
3. Na ±1 minuut staan alle foto's in `images/` en verwijzen de pagina's naar je eigen kopie.

### 3. Zet de site op Render
1. Op [render.com](https://render.com): **New → Blueprint** en kies je GitHub-repository.
   Render leest `render.yaml` en maakt een *Static Site* aan (gratis).
2. Na een minuut staat de site online op `https://dediliehoeve.onrender.com` (of gelijkaardig). Kijk alles goed na.
3. Elke wijziging die je naar GitHub pusht, staat binnen een minuut automatisch online.

> Werken de doorverwijzingen uit `render.yaml` niet? Voeg ze dan toe in het Render-dashboard onder **Redirects/Rewrites** (type *Redirect*).

### 4. Online boeken instellen met Cal.com
1. Maak een gratis account op [cal.com](https://cal.com) (gebruikersnaam **dedilie-hoeve-ejjva4**)
   (andere naam? Pas `CAL_USERNAME` bovenaan in `assets/site.js` aan).
2. Koppel je agenda (Google/Outlook) zodat je enkel vrije momenten aanbiedt.
3. Maak twee afspraaktypes:
   - **fundament-scan** — 60 min, gratis
   - **dilie-signature** — 60 min, met prijs
4. Online betalen: installeer in Cal.com de **Stripe**-app en zet bij *dilie-signature* onder
   **Payments** de prijs. Activeer in Stripe ook **Bancontact**, dat gebruiken de meeste Belgen.
5. Voeg bij beide afspraaktypes een vraag toe naar het adres/de locatie van de les.

De boekknoppen op de site openen de agenda in een venster. Zolang Cal.com niet is ingesteld, kom je op een foutpagina van Cal.com uit: test dit dus voor je het domein omzet.

### 5. Domeinnaam omzetten
1. In Render: **Settings → Custom Domains** → voeg `www.dediliehoeve.be` en `dediliehoeve.be` toe.
2. Bij je domeinregistrar (de DNS-instellingen van dediliehoeve.be):
   - **A-record** voor `dediliehoeve.be` → `216.24.57.1`
   - **CNAME-record** voor `www` → je Render-adres (bv. `dediliehoeve.onrender.com`)
   - Verwijder de oude Wix-records en eventuele **AAAA-records**.
3. Wacht tot Render het domein als *Verified* toont (meestal minder dan een uur). Het SSL-certificaat komt er automatisch bij.
4. **E-mail niet vergeten:** raak de MX-records van `timmy@dediliehoeve.be` niet aan, anders werkt je mailbox niet meer.

### 6. Afronden
- Controleer in Google Search Console dat de site nog geverifieerd is (de verificatiecode staat al in de pagina's) en dien `https://www.dediliehoeve.be/sitemap.xml` in.
- Zeg pas daarna je Wix-abonnement op.
