# Melding bij elke boeking (WhatsApp en/of Telegram)

Bij elke nieuwe, verzette of geannuleerde boeking in Cal.com krijg je een bericht:

> 🐴 **Nieuwe boeking**: Fundament scan (gratis kennismaking)
> 📅 maandag 9 november, 18:00–19:00
> 👤 Sarah Peeters · +32 470 12 34 56
> ✉️ sarah@voorbeeld.be
> 📍 Kerkstraat 12, Herentals

Het werkt zo: Cal.com stuurt een seintje (webhook) naar een gratis Google Apps Script (`boekingsmeldingen.gs`). Dat script stuurt de melding door:
- **WhatsApp naar je eigen nummer**, gratis via [CallMeBot](https://www.callmebot.com/blog/free-api-whatsapp-messages/), en/of
- **een Telegram-groep**, gratis via een eigen bot.

## A1. WhatsApp via CallMeBot (±3 min)

1. Open [deze pagina van CallMeBot](https://www.callmebot.com/blog/free-api-whatsapp-messages/) en zoek het **telefoonnummer van CallMeBot**. Het nummer verandert soms, gebruik dus het nummer op die pagina.
2. Sla dat nummer op in je contacten, bv. als "CallMeBot".
3. Stuur dat contact via WhatsApp exact dit bericht: `I allow callmebot to send me messages`
4. Binnen enkele minuten krijg je een antwoord met je **apikey** (een getal). Bewaar dat.

Goed om te weten:
- CallMeBot is gratis voor persoonlijk gebruik, maar het is een kleine externe dienst zonder garanties. Komt er eens een melding niet door, kijk dan in Cal.com onder **Bookings**.
- De klantgegevens passeren langs de servers van CallMeBot. Wil je dat beperken, zet dan `WHATSAPP_KORT = true`. Je krijgt dan enkel het type sessie, de datum en de naam.

## A2. Telegram-groep (optioneel, ±5 min)

1. Maak in Telegram een groep **DeDilieHoeve**.
2. Stuur `/newbot` naar **@BotFather** (met blauw vinkje) en kies een naam en een gebruikersnaam die eindigt op `bot`. Je krijgt een **token**.
3. Voeg de bot toe aan je groep en stuur daar `/start`.

## B. Google Apps Script (±10 min)

1. Ga naar [script.google.com](https://script.google.com) → **Nieuw project**, en noem het `Boekingsmeldingen`.
2. Wis wat er staat en plak de inhoud van `boekingsmeldingen.gs`.
3. Vul bovenaan in:
   - `GEHEIM`: een zelfgekozen lang woord zonder spaties (bv. `dilie-7Kq2mP9xR4`)
   - **WhatsApp:** `WHATSAPP_NUMMER` (jouw nummer met +32) en `CALLMEBOT_KEY` (de apikey)
   - **Telegram (optioneel):** `TELEGRAM_TOKEN`. Voer daarna de functie **zoekGroepId** uit en plak het groeps-ID bij `TELEGRAM_GROEP_ID`.
4. Klik op **Opslaan**. Kies bovenaan de functie **proefbericht** en klik op **Uitvoeren**.
   - Geef toestemming als Google erom vraagt. Bij "app niet geverifieerd": **Geavanceerd → Ga naar Boekingsmeldingen**.
   - Je krijgt een testbericht op WhatsApp en/of in Telegram.
5. Klik rechtsboven op **Implementeren → Nieuwe implementatie**:
   - Klik op het tandwiel bij *Type selecteren* en kies **Web-app**.
   - *Uitvoeren als*: **Ik**
   - *Wie heeft toegang*: **Iedereen**
   - Klik op **Implementeren** en kopieer de **URL van de web-app** (eindigt op `/exec`).

## C. Cal.com (±3 min)

1. Ga naar **Settings → Developer → Webhooks → New**.
2. *Subscriber URL*: de web-app-URL, met daarachter `?token=` en je geheim. Bijvoorbeeld:
   `https://script.google.com/macros/s/AKfy.../exec?token=dilie-7Kq2mP9xR4`
3. *Event triggers*: vink **Booking Created**, **Booking Rescheduled** en **Booking Cancelled** aan.
4. Laat *Secret* en *Payload template* leeg en klik op **Create Webhook**.
5. Boek zelf een fundament scan op de site om te testen, en annuleer ze daarna.

## Goed om te weten

- **Script later aanpassen?** Kies dan **Implementeren → Implementaties beheren → ✏️ → Versie: Nieuwe versie → Implementeren**. Zo blijft de URL dezelfde.
- **Foutmelding in Cal.com terwijl het bericht toch aankomt?** Google stuurt eerst een doorverwijzing terug, en Cal.com ziet dat soms als een fout. Komt het bericht aan, dan werkt alles.
- **Code gelekt?** Een nieuwe CallMeBot-code vraag je aan door het activatiebericht opnieuw te sturen. Een nieuw bot-token krijg je met `/revoke` bij @BotFather.
