/* De Dilie Hoeve — kleine scripts voor menu en online boeken */

/* ===== INSTELLINGEN — pas hier aan ===== */
const CAL_USERNAME = "dedilie-hoeve-ejjva4";          // je gebruikersnaam op cal.com
const CAL_EVENTS = {
  fundament: "fundament-scan",                 // gratis kennismaking (1 u)
  signature: "dilie-signature",                // 5 sessies inplannen (na betaling)
};
// Stripe-betaallink voor het pakket De Dilie signature (5 sessies, €185).
// Na betaling stuurt Stripe de klant door naar /signature-inplannen/
const STRIPE_SIGNATURE_LINK = "https://buy.stripe.com/5kQ9AT7f03ll6n0cfZ6g802";
const WHATSAPP_SIGNATURE = "https://wa.me/32498471767?text=" +
  encodeURIComponent("Hallo Timmy, ik heb interesse in De Dilie signature (5 sessies).");
/* ======================================= */

// Mobiel menu
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Ervaringen: "Lees verder" bij lange teksten en pijltjes om te schuiven
  initReviews();

  // Knop voor het pakket: eerst betalen via Stripe
  document.querySelectorAll('[data-book="signature"]').forEach((el) => {
    el.setAttribute("href", STRIPE_SIGNATURE_LINK || WHATSAPP_SIGNATURE);
    if (!STRIPE_SIGNATURE_LINK) { el.setAttribute("target", "_blank"); el.setAttribute("rel", "noopener"); }
  });

  // Agenda rechtstreeks in de pagina (pagina na betaling)
  const inline = document.querySelector("[data-cal-inline]");
  if (inline) {
    loadCal();
    Cal.ns.dilie("inline", {
      elementOrSelector: inline,
      calLink: `${CAL_USERNAME}/${CAL_EVENTS[inline.dataset.calInline]}`,
      layout: "month_view",
      config: { theme: "light" },
    });
  }

  // Overige boekknoppen openen de Cal.com-agenda
  document.querySelectorAll('[data-book]:not([data-book="signature"])').forEach((el) => {
    const slug = CAL_EVENTS[el.dataset.book];
    if (!slug) return;
    const link = `${CAL_USERNAME}/${slug}`;
    // Zonder JavaScript of als Cal.com niet laadt: gewoon naar de boekingspagina
    el.setAttribute("href", `https://cal.com/${link}`);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
    // Met JavaScript: agenda opent als venster op de eigen site
    el.addEventListener("click", (e) => {
      if (window.Cal && Cal.ns && Cal.ns.dilie) {
        e.preventDefault();
        Cal.ns.dilie("modal", { calLink: link, config: { layout: "month_view", theme: "light" } });
      }
    });
  });

  // Cal.com-script alleen laden op pagina's met een boekknop
  if (document.querySelector('[data-book]:not([data-book="signature"])') && !window.Cal) loadCal();
});

function loadCal() {
  (function (C, A, L) {
    let p = function (a, ar) { a.q.push(ar); };
    let d = C.document;
    C.Cal = C.Cal || function () {
      let cal = C.Cal; let ar = arguments;
      if (!cal.loaded) {
        cal.ns = {}; cal.q = cal.q || [];
        d.head.appendChild(d.createElement("script")).src = A;
        cal.loaded = true;
      }
      if (ar[0] === L) {
        const api = function () { p(api, arguments); };
        const namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === "string") {
          cal.ns[namespace] = cal.ns[namespace] || api;
          p(cal.ns[namespace], ar);
          p(cal, ["initNamespace", namespace]);
        } else p(cal, ar);
        return;
      }
      p(cal, ar);
    };
  })(window, "https://app.cal.com/embed/embed.js", "init");

  Cal("init", "dilie", { origin: "https://cal.com" });
  Cal.ns.dilie("ui", {
    theme: "light",
    cssVarsPerTheme: { light: { "cal-brand": "#3c4521" } },
    hideEventTypeDetails: false,
    layout: "month_view",
  });
}

function initReviews() {
  const lijst = document.querySelector(".reviews");
  if (!lijst) return;
  const kaarten = [...lijst.querySelectorAll(".review")];

  // Lange ervaringen inkorten met een knop "Lees verder"
  kaarten.forEach((k) => {
    const p = k.querySelector("blockquote p");
    k.classList.add("is-long");
    if (p.scrollHeight <= p.clientHeight + 2) { k.classList.remove("is-long"); return; }
    const knop = document.createElement("button");
    knop.type = "button";
    knop.className = "review-more";
    knop.textContent = "Lees verder";
    knop.setAttribute("aria-expanded", "false");
    knop.addEventListener("click", () => {
      const open = k.classList.toggle("is-open");
      knop.textContent = open ? "Minder tonen" : "Lees verder";
      knop.setAttribute("aria-expanded", open ? "true" : "false");
    });
    k.querySelector("blockquote").after(knop);
  });

  // Pijltjes en teller, alleen als niet alles tegelijk zichtbaar is
  const nav = document.querySelector(".reviews-nav");
  const teller = nav.querySelector(".reviews-count");
  const [vorige, volgende] = nav.querySelectorAll(".reviews-btn");
  const stap = () => kaarten[0].getBoundingClientRect().width + parseFloat(getComputedStyle(lijst).columnGap || 0);
  const bijwerken = () => {
    const past = lijst.scrollWidth <= lijst.clientWidth + 2;
    nav.hidden = past;
    if (past) return;
    const zichtbaar = Math.max(1, Math.round(lijst.clientWidth / stap()));
    const eerste = Math.round(lijst.scrollLeft / stap());
    const laatste = Math.min(kaarten.length, eerste + zichtbaar);
    teller.textContent = (zichtbaar > 1 ? (eerste + 1) + "–" + laatste : laatste) + " / " + kaarten.length;
    vorige.disabled = lijst.scrollLeft <= 2;
    volgende.disabled = lijst.scrollLeft + lijst.clientWidth >= lijst.scrollWidth - 2;
  };
  [vorige, volgende].forEach((b) => b.addEventListener("click", () => {
    lijst.scrollBy({ left: Number(b.dataset.dir) * stap(), behavior: "smooth" });
  }));
  lijst.addEventListener("scroll", () => requestAnimationFrame(bijwerken), { passive: true });
  window.addEventListener("resize", bijwerken);
  bijwerken();
}
