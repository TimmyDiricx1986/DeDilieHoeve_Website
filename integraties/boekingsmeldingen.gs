/**
 * De Dilie Hoeve — melding bij elke Cal.com-boeking via WhatsApp (CallMeBot) en/of Telegram
 *
 * Werking: Cal.com stuurt bij elke boeking, annulering of verzetting een seintje
 * (webhook) naar dit script. Het script stuurt een WhatsApp naar je eigen nummer
 * (gratis via CallMeBot) en/of zet een bericht in een Telegram-groep.
 *
 * Installatie: zie integraties/README.md in de repository.
 */

// ===== INSTELLINGEN =====
const GEHEIM = 'kies-zelf-een-lang-woord-zonder-spaties'; // moet ook achteraan de webhook-URL in Cal.com

// WhatsApp naar je eigen nummer via CallMeBot (laat leeg om niet te gebruiken)
const WHATSAPP_NUMMER = '+32498471767';   // jouw gsm-nummer, met +32
const CALLMEBOT_KEY = '';                 // de code die CallMeBot je via WhatsApp stuurt
const WHATSAPP_KORT = false;              // true = zonder telefoon, e-mail en adres van de klant

// Telegram-groep (optioneel, laat leeg om niet te gebruiken)
const TELEGRAM_TOKEN = '';                // van @BotFather, bv. 123456789:AAH...
const TELEGRAM_GROEP_ID = '';             // via zoekGroepId(), bv. -1001234567890
// ========================

const NAMEN = {
  'fundament-scan': 'Fundament scan (gratis kennismaking)',
  'dilie-signature': 'De Dilie signature',
};
const DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli',
  'augustus', 'september', 'oktober', 'november', 'december'];

/** Ontvangt het seintje van Cal.com. */
function doPost(e) {
  if (!e || !e.parameter || e.parameter.token !== GEHEIM) {
    return antwoord('geweigerd');
  }
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return antwoord('geen geldige gegevens');
  }
  // Cal.com stuurt bij het instellen soms een testping
  if (data.triggerEvent === 'PING' || !data.payload) return antwoord('ok');

  verstuur(data.triggerEvent, data.payload);
  return antwoord('ok');
}

/** Stuurt de melding naar alle ingestelde kanalen. */
function verstuur(soort, b) {
  const resultaten = [];
  const volledig = maakBericht(soort, b, false);
  if (!volledig) return resultaten;
  if (CALLMEBOT_KEY && WHATSAPP_NUMMER) {
    resultaten.push(stuurNaarWhatsApp(WHATSAPP_KORT ? maakBericht(soort, b, true) : volledig));
  }
  if (TELEGRAM_TOKEN && TELEGRAM_GROEP_ID) {
    resultaten.push(stuurNaarTelegram(volledig));
  }
  return resultaten;
}

/** Bouwt het bericht op uit de gegevens van Cal.com. */
function maakBericht(soort, b, kort) {
  const kop = {
    BOOKING_CREATED: '🐴 <b>Nieuwe boeking</b>',
    BOOKING_RESCHEDULED: '🔁 <b>Boeking verzet</b>',
    BOOKING_CANCELLED: '❌ <b>Boeking geannuleerd</b>',
  }[soort];
  if (!kop) return null; // andere meldingen negeren

  const r = b.responses || {};
  const klant = (b.attendees && b.attendees[0]) || {};
  const naam = waarde(r.name) || klant.name || 'Onbekend';
  const email = waarde(r.email) || klant.email || '';
  const telefoon = waarde(r.attendeePhoneNumber) || klant.phoneNumber || '';
  const adres = adresVan(r.location, b.location);
  const opmerking = waarde(r.notes) || b.additionalNotes || '';
  const type = NAMEN[b.type] || b.eventTitle || b.type || b.title || 'Afspraak';

  const regels = [
    kop + ': ' + html(type),
    '📅 ' + html(datum(b.startTime, b.endTime)),
    '👤 ' + html(naam) + (telefoon && !kort ? ' · ' + html(telefoon) : ''),
  ];
  if (!kort) {
    if (email) regels.push('✉️ ' + html(email));
    if (adres) regels.push('📍 ' + html(adres));
    if (opmerking) regels.push('📝 ' + html(opmerking));
  }
  if (soort === 'BOOKING_CANCELLED' && b.cancellationReason) {
    regels.push('💬 Reden: ' + html(b.cancellationReason));
  }
  return regels.join('\n');
}

/** Haalt het adres van de les uit de boeking. */
function adresVan(locatieAntwoord, locatie) {
  const v = locatieAntwoord && locatieAntwoord.value;
  if (v && typeof v === 'object' && v.optionValue) return String(v.optionValue);
  if (typeof v === 'string' && !/^(integrations:|attendee|inPerson)/i.test(v)) return v;
  if (typeof locatie === 'string' && locatie && !/^(integrations:|attendee|inPerson)/i.test(locatie)) return locatie;
  return '';
}

function waarde(veld) {
  if (veld == null) return '';
  if (typeof veld === 'object') return veld.value != null ? String(veld.value) : '';
  return String(veld);
}

/** "maandag 9 november, 18:00–19:00" in Belgische tijd. */
function datum(start, einde) {
  if (!start) return 'datum onbekend';
  const tz = 'Europe/Brussels';
  const s = new Date(start);
  const dag = Number(Utilities.formatDate(s, tz, 'u')) % 7; // 1 = maandag … 7 = zondag
  const maand = Number(Utilities.formatDate(s, tz, 'M')) - 1;
  let tekst = DAGEN[dag] + ' ' + Utilities.formatDate(s, tz, 'd') + ' ' + MAANDEN[maand] +
    ', ' + Utilities.formatDate(s, tz, 'HH:mm');
  if (einde) tekst += '–' + Utilities.formatDate(new Date(einde), tz, 'HH:mm');
  return tekst;
}

function html(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function stuurNaarTelegram(tekst) {
  const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendMessage', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({
      chat_id: TELEGRAM_GROEP_ID,
      text: tekst,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) {
    console.error('Telegram gaf een fout: ' + res.getContentText());
  }
  return res.getResponseCode();
}

/** WhatsApp naar je eigen nummer via CallMeBot (gratis voor persoonlijk gebruik). */
function stuurNaarWhatsApp(tekstHtml) {
  const tekst = tekstHtml
    .replace(/<b>(.*?)<\/b>/g, '*$1*')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const url = 'https://api.callmebot.com/whatsapp.php' +
    '?phone=' + encodeURIComponent(WHATSAPP_NUMMER) +
    '&text=' + encodeURIComponent(tekst) +
    '&apikey=' + encodeURIComponent(CALLMEBOT_KEY);
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) {
    console.error('CallMeBot gaf een fout: ' + res.getContentText());
  }
  return res.getResponseCode();
}

function antwoord(tekst) {
  return ContentService.createTextOutput(tekst);
}

// ===== HULPFUNCTIES OM UIT TE VOEREN TIJDENS HET INSTELLEN =====

/** Enkel voor Telegram: toont het ID van de groep(en) waarin je bot zit. */
function zoekGroepId() {
  const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/getUpdates', { muteHttpExceptions: true });
  const data = JSON.parse(res.getContentText());
  if (!data.ok) {
    console.log('Fout: controleer je TELEGRAM_TOKEN. Antwoord van Telegram: ' + res.getContentText());
    return;
  }
  const groepen = {};
  data.result.forEach((u) => {
    const m = u.message || u.my_chat_member || u.channel_post || {};
    const chat = m.chat;
    if (chat && chat.type !== 'private') groepen[chat.id] = chat.title;
  });
  const ids = Object.keys(groepen);
  if (!ids.length) {
    console.log('Nog geen groep gevonden. Zet de bot in de groep, stuur daar een bericht (bv. /start) en voer dit opnieuw uit.');
    return;
  }
  ids.forEach((id) => console.log('Groep "' + groepen[id] + '" heeft ID: ' + id));
  console.log('Kopieer het ID (met het minteken) naar TELEGRAM_GROEP_ID bovenaan.');
}

/** Stuurt een proefbericht met een verzonnen boeking naar alle ingestelde kanalen. */
function proefbericht() {
  const voorbeeld = {
    type: 'fundament-scan',
    startTime: new Date(Date.now() + 6 * 864e5).toISOString(),
    endTime: new Date(Date.now() + 6 * 864e5 + 36e5).toISOString(),
    attendees: [{ name: 'Proefklant (dit is een test)', email: 'test@voorbeeld.be' }],
    responses: { location: { value: { value: 'attendeeInPerson', optionValue: 'Voorbeeldstraat 1, Herentals' } } },
  };
  const codes = verstuur('BOOKING_CREATED', voorbeeld);
  if (!codes.length) console.log('Niets verstuurd: vul CALLMEBOT_KEY (WhatsApp) of de Telegram-gegevens in.');
  else if (codes.every((c) => c === 200)) console.log('Gelukt! Kijk op je gsm.');
  else console.log('Er ging iets mis, zie de foutmelding hierboven.');
}
