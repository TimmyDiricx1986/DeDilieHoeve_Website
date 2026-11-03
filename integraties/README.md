# Boekingen in de Telegram-groep

Bij elke nieuwe, verzette of geannuleerde boeking in Cal.com verschijnt een bericht in de Telegram-groep **DeDilieHoeve**:

> 🐴 **Nieuwe boeking**: Fundament scan (gratis kennismaking)
> 📅 maandag 9 november, 18:00–19:00
> 👤 Sarah Peeters · +32 470 12 34 56
> ✉️ sarah@voorbeeld.be
> 📍 Kerkstraat 12, Herentals

Alles is gratis: Cal.com stuurt een seintje (webhook) naar een Google Apps Script, en dat zet het bericht in de groep via een Telegram-bot.

## A. Telegram (±5 min)

1. Installeer Telegram en maak een groep **DeDilieHoeve** met de mensen die de meldingen moeten krijgen.
2. Zoek in Telegram **@BotFather** (met blauw vinkje) en stuur `/newbot`.
   - Naam: `DeDilieHoeve Meldingen`
   - Gebruikersnaam: moet eindigen op `bot`, bv. `dediliehoeve_meldingen_bot`
3. BotFather geeft je een **token** (zoals `123456789:AAH...`). Bewaar het goed en deel het met niemand.
4. Voeg de bot toe als lid van je groep en stuur in de groep het bericht `/start`.

## B. Google Apps Script (±10 min)

1. Ga naar [script.google.com](https://script.google.com) → **Nieuw project**, en noem het `Cal.com naar Telegram`.
2. Wis wat er staat en plak de inhoud van `telegram-meldingen.gs`.
3. Vul bovenaan in:
   - `TELEGRAM_TOKEN`: het token van BotFather
   - `GEHEIM`: een zelfgekozen lang woord zonder spaties (bv. `dilie-7Kq2mP9xR4`)
4. Klik op **Opslaan**. Kies bovenaan de functie **zoekGroepId** en klik op **Uitvoeren**.
   - Geef toestemming als Google erom vraagt. Bij "app niet geverifieerd": **Geavanceerd → Ga naar Cal.com naar Telegram**.
   - Onderaan verschijnt het groeps-ID, bv. `-1001234567890`. Plak het (met minteken) bij `TELEGRAM_GROEP_ID` en **sla op**.
5. Kies de functie **proefbericht** → **Uitvoeren**. In je groep verschijnt een testbericht.
6. Klik rechtsboven op **Implementeren → Nieuwe implementatie**:
   - Klik op het tandwiel bij *Type selecteren* en kies **Web-app**.
   - *Uitvoeren als*: **Ik**
   - *Wie heeft toegang*: **Iedereen**
   - Klik op **Implementeren** en kopieer de **URL van de web-app** (eindigt op `/exec`).

## C. Cal.com (±3 min)

1. Ga naar **Settings → Developer → Webhooks → New**.
2. *Subscriber URL*: de web-app-URL, met daarachter `?token=` en je geheim. Bijvoorbeeld:
   `https://script.google.com/macros/s/AKfy.../exec?token=dilie-7Kq2mP9xR4`
3. *Event triggers*: vink **Booking Created**, **Booking Rescheduled** en **Booking Cancelled** aan. De rest mag uit.
4. Laat *Secret* en *Payload template* leeg en klik op **Create Webhook**.
5. Boek zelf een fundament scan op de site om te testen, en annuleer ze daarna.

## Goed om te weten

- **Script later aanpassen?** Kies dan **Implementeren → Implementaties beheren → ✏️ → Versie: Nieuwe versie → Implementeren**. Zo blijft de URL dezelfde.
- **Foutmelding in Cal.com terwijl het bericht toch aankomt?** Google stuurt eerst een doorverwijzing terug, en Cal.com ziet dat soms als een fout. Komt het bericht aan, dan werkt alles.
- **Privacy:** iedereen in de groep ziet naam, telefoonnummer en adres van de klant. Hou de groep beperkt tot mensen die dat mogen zien.
- **Bot-token gelekt?** Stuur `/revoke` naar @BotFather voor een nieuw token, en vul dat in het script in.
