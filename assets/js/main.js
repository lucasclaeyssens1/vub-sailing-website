/* VUB Sailing: shared behaviour for every page.
   1. header + footer (one place to edit for all pages)
   2. language NL / EN: Dutch lives in the HTML (the default), English in assets/js/i18n.js
   3. mobile menu, entrances, scroll effects (data-fx), heading swoosh
   4. contact form (mailto)
   Add a page: copy a page, keep <div id="site-header"></div> and <div id="site-footer"></div>, add it to NAV below. */

const SITE = {
  email: "lucas.claeyssens1@gmail.com",
  instagram: "https://www.instagram.com/nacra17bel/",
  // The main menu. All pages are equal. "key" is the translation key, "nl" the Dutch text.
  NAV: [
    { href: "index.html", key: "nav.home", nl: "Home" },
    { href: "team.html", key: "nav.team", nl: "Team",
      // Shown on hover (desktop) and indented under Team (mobile menu)
      sub: [
        { href: "team.html#ploeg", key: "nav.sub.crew", nl: "De ploeg rond de boot" },
        { href: "team.html#wie-is-wie", key: "nav.sub.people", nl: "Wie is wie" },
        { href: "team.html#resultaten", key: "nav.sub.results", nl: "Resultaten" },
        { href: "team.html#kalender", key: "nav.sub.calendar", nl: "Kalender" },
      ] },
    { href: "partners.html", key: "nav.partners", nl: "Partners" },
    { href: "contact.html", key: "nav.contact", nl: "Word partner" },
  ],
};

const page = location.pathname.split("/").pop() || "index.html";
const LOGO = '<img src="assets/img/logo.png" alt="VUB Sailing" width="600" height="183">';

/* ---------- 1. Header and footer ---------- */
function renderHeader() {
  const el = document.getElementById("site-header");
  if (!el) return;
  const links = SITE.NAV.map((n) => {
    const current = n.href === page || (n.also || []).includes(page) ? ' aria-current="page"' : "";
    const a = `<a href="${n.href}" data-i18n="${n.key}"${current}>${n.nl}</a>`;
    if (!n.sub) return a;
    const sub = n.sub.map((s) => `<a href="${s.href}" data-i18n="${s.key}">${s.nl}</a>`).join("");
    const toggle = `<button type="button" class="nav__expand" aria-expanded="false" aria-label="Toon onderdelen" data-i18n-attr="aria-label:nav.expand"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`;
    return `<div class="nav__item">${a}${toggle}<div class="nav__sub">${sub}</div></div>`;   // the button only shows in the mobile menu
  }).join("");
  el.outerHTML = `
  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="index.html" aria-label="VUB Sailing home">${LOGO}</a>
      <button class="menu-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Menu"><span></span><span></span><span></span></button>
      <nav class="nav" id="main-nav" aria-label="Hoofdmenu">
        ${links}
        <div class="nav__util">
          <div class="lang" role="group" aria-label="Taal / Language">
            <button type="button" data-lang="nl" aria-pressed="false">NL</button>
            <button type="button" data-lang="en" aria-pressed="false">EN</button>
          </div>
          <a class="nav__login" href="login.html"${page === "login.html" || page === "portal.html" ? ' aria-current="page"' : ""}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span data-i18n="footer.login">Teamlogin</span></a>
        </div>
      </nav>
    </div>
  </header>`;
}

function renderFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;
  const year = new Date().getFullYear();
  el.outerHTML = `
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-top">
        <div>
          ${LOGO.replace("<img", '<img loading="lazy"')}
          <p data-i18n="footer.line">Een onderzoeks- en innovatieteam van de Vrije Universiteit Brussel, rond olympisch zeilen.</p>
        </div>
        <div>
          <h4 data-i18n="footer.explore">Ontdek</h4>
          <ul>${SITE.NAV.map((n) => `<li><a href="${n.href}" data-i18n="${n.key}">${n.nl}</a></li>`).join("")}<li><a href="team.html#resultaten" data-i18n="nav.results">Resultaten en kalender</a></li></ul>
        </div>
        <div>
          <h4 data-i18n="footer.contact">Contact</h4>
          <ul>
            <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
            <li><a class="ig-link" href="${SITE.instagram}" target="_blank" rel="noopener" aria-label="Instagram @nacra17bel"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg><span>@nacra17bel</span></a></li>
            <li><a href="login.html" data-i18n="footer.login">Teamlogin</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; ${year} VUB Sailing</span>
        <span data-i18n="footer.credits">Foto's: Sailing Energy / World Sailing en het team</span>
      </div>
    </div>
  </footer>`;
}

/* ---------- 2. Language ---------- */
const BASE = "nl";                                   // the language written in the HTML
const I18N = { nl: {}, en: {}, ...(window.I18N || {}) };
const LANG_KEY = "vubsailing.lang";

function captureBase() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.dataset.i18n;
    if (!(k in I18N[BASE])) I18N[BASE][k] = el.innerHTML;
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(";").forEach((pair) => {
      const [attr, k] = pair.split(":");
      if (!(k in I18N[BASE])) I18N[BASE][k] = el.getAttribute(attr);
    });
  });
}

function t(key) {
  const lang = document.documentElement.lang;
  return (I18N[lang] && I18N[lang][key]) ?? I18N[BASE][key] ?? key;
}

function setLang(lang) {
  if (!I18N[lang]) lang = BASE;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = I18N[lang][el.dataset.i18n] ?? I18N[BASE][el.dataset.i18n];
    if (v != null) el.innerHTML = v;
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(";").forEach((pair) => {
      const [attr, k] = pair.split(":");
      const v = I18N[lang][k] ?? I18N[BASE][k];
      if (v != null) el.setAttribute(attr, v);
    });
  });
  const titleKey = document.body.dataset.titleKey;
  const title = titleKey && (I18N[lang][titleKey] || I18N[BASE][titleKey]);
  if (title) document.title = title;
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* private mode */ }
  document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
}

function initialLang() {
  try { return localStorage.getItem(LANG_KEY) || BASE; } catch (e) { return BASE; }  // first visit: Dutch
}

/* ---------- 3. Menu, entrances, scroll effects ---------- */
function initMenu() {
  const btn = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  if (!btn || !nav) return;
  const close = () => { nav.classList.remove("open"); document.body.classList.remove("menu-open"); btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", () => {
    const open = !nav.classList.contains("open");
    nav.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  // Mobile menu: the parts under Team stay folded until the arrow is tapped
  nav.querySelectorAll(".nav__expand").forEach((b) => b.addEventListener("click", () => {
    const open = b.parentElement.classList.toggle("open");
    b.setAttribute("aria-expanded", String(open));
  }));
  document.addEventListener("keydown", (e) => e.key === "Escape" && close());
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
}

function addSwooshes() {
  document.querySelectorAll("[data-swoosh]").forEach((h) => {
    h.insertAdjacentHTML("afterend",
      `<svg class="swoosh${h.closest(".center") ? " mid" : ""}" viewBox="0 0 132 14" aria-hidden="true"><path d="M2 7 Q 18 1, 34 7 T 66 7 T 98 7 T 130 7"/></svg>`);
  });
}

function initReveal() {
  const els = document.querySelectorAll(".reveal, .stagger, [data-swoosh]");
  if (!("IntersectionObserver" in window)) { document.documentElement.classList.add("no-io"); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      if (e.target.classList.contains("stagger")) setTimeout(() => e.target.classList.add("done"), 1400);
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
  els.forEach((el) => io.observe(el));

  // Research themes light up one by one as they pass the middle of the screen.
  const themes = document.querySelectorAll(".theme");
  if (themes.length) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle("active", e.isIntersecting));
    }, { rootMargin: "-30% 0px -30% 0px" });
    themes.forEach((th) => io2.observe(th));
  }
}

/* Words light up while you read down the page (data-fx="words"). */
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("w")) walk(n);
    });
  };
  walk(el);
  el._words = [...el.querySelectorAll(".w")];
}

/* Scroll-linked effects: sets --p (0..1) on every [data-fx] element.
   hero: 0 at the top, 1 when scrolled past · grow: 0 entering, 1 when filling the screen · words · line */
function initScrollFx() {
  const els = [...document.querySelectorAll("[data-fx]")];
  if (!els.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  els.filter((e) => e.dataset.fx === "words").forEach(splitWords);
  document.addEventListener("langchange", () => {
    els.filter((e) => e.dataset.fx === "words").forEach(splitWords);
    update();
  });
  const clamp = (v) => Math.max(0, Math.min(1, v));
  function update() {
    ticking = false;
    const vh = window.innerHeight;
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;              // far away: skip
      let p = 1;
      if (!reduce) {
        switch (el.dataset.fx) {
          case "hero": p = clamp(-r.top / (r.height * 0.9)); break;
          case "grow": p = clamp((vh - r.top) / (vh * 0.85)); break;
          case "line": p = clamp((vh * 0.9 - r.top) / (vh * 0.5)); break;
          case "words": p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.2)); break;
        }
      }
      el.style.setProperty("--p", p.toFixed(3));
      if (el._words) {
        const n = el._words.length, on = Math.round(p * n * 1.08);
        el._words.forEach((w, i) => w.classList.toggle("on", i < on));
      }
    });
  }
  let ticking = false;
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  update();
}

/* ---------- 4. Contact form: opens the visitor's mail app ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = Object.fromEntries(new FormData(form));
    const subject = `VUB Sailing: ${d.interest || "contact"} (${d.organisation || d.name})`;
    const body = [`Naam / Name: ${d.name}`, `Organisatie / Organisation: ${d.organisation || "-"}`, `E-mail: ${d.email}`,
      `Interesse / Interest: ${d.interest}`, "", d.message].join("\n");
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    form.closest(".form").classList.add("sent");
  });
  const again = document.getElementById("form-again");
  if (again) again.addEventListener("click", () => form.closest(".form").classList.remove("sent"));
}

/* ---------- Boot ---------- */
renderHeader();
renderFooter();
addSwooshes();
captureBase();
setLang(initialLang());
initMenu();
initReveal();
initScrollFx();
initContactForm();

window.VUB = { t, setLang, SITE };
