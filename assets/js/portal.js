/* VUB Sailing: analysis portal. Builds the upload form from assets/js/modules.js, sends the files to the
   private analysis server with the login token, and shows the report that comes back. */
(function () {
  const cfg = window.VUB_CONFIG || {};
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
  // On your own computer you can point the portal at a local server: localStorage "vubsailing.devApi".
  const API = (cfg.API_URL || (isLocal && localStorage.getItem("vubsailing.devApi")) || "").replace(/\/$/, "");
  let currentUser = null;
  const MODULES = window.VUB_MODULES || [];
  const t = (k) => window.VUB.t(k);
  const lang = () => document.documentElement.lang;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // A label is either a plain string or { en, nl }. Rendered as a span that switches with the language.
  const ml = (v) => typeof v === "string" ? esc(v)
    : `<span class="ml" data-en="${esc(v.en)}" data-nl="${esc(v.nl || v.en)}">${esc(v[lang()] || v.en)}</span>`;

  const $ = (id) => document.getElementById(id);
  let mod = MODULES.find((m) => !m.soon) || MODULES[0];
  let rep = mod && mod.reports[0];
  const reports = [];

  function renderModules() {
    $("modules").innerHTML = MODULES.map((m) =>
      `<button type="button" class="module" data-id="${m.id}" aria-pressed="${m === mod}" ${m.soon ? "disabled" : ""}>
        ${esc(m.name)}${m.soon ? `<small data-i18n="portal.soon">${t("portal.soon")}</small>` : ""}</button>`).join("");
    $("modules").querySelectorAll(".module:not([disabled])").forEach((b) => b.addEventListener("click", () => {
      mod = MODULES.find((m) => m.id === b.dataset.id); rep = mod.reports[0]; renderAll();
    }));
  }

  function renderTabs() {
    $("tabs").innerHTML = mod.reports.map((r) =>
      `<button type="button" class="tab" role="tab" data-id="${r.id}" aria-selected="${r === rep}">${ml(r.label)}</button>`).join("");
    $("tabs").querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => {
      rep = mod.reports.find((r) => r.id === b.dataset.id); renderTabs(); renderForm();
    }));
  }

  function fieldHtml(f) {
    const id = `fld-${f.id}`;
    const req = f.required ? "required" : "";
    let input;
    if (f.type === "select") {
      input = `<select id="${id}" name="${f.id}" ${req}>${f.options.map(([v, l]) => `<option value="${esc(v)}">${typeof l === "string" ? esc(l) : esc(l[lang()] || l.en)}</option>`).join("")}</select>`;
    } else {
      const extra = f.type === "number" ? 'step="0.1" min="0" inputmode="decimal"' : "";
      input = `<input id="${id}" name="${f.id}" type="${f.type}" ${req} ${extra}>`;
    }
    return `<div class="field"><label for="${id}">${ml(f.label)}</label>${input}</div>`;
  }

  // A report with "sessions": one block (CSV + its own fields) per session; field names get _1, _2, ...
  function sessionBlock(i) {
    const s = rep.sessions;
    const fs = s.fields.map((x) => ({ ...x, id: `${x.id}_${i}` }));
    const small = fs.filter((x) => x.col === 3);
    const big = fs.filter((x) => x.col !== 3);
    return `<fieldset class="session-block">
      <legend>${ml(s.label)} ${i}</legend>
      <label class="drop">
        <input type="file" name="${s.file.id}_${i}" accept="${s.file.accept}" required>
        <strong>${ml(s.file.label)}</strong><br><span data-i18n="portal.drop">${t("portal.drop")}</span>
        <div class="drop__files"></div>
      </label>
      ${big.map(fieldHtml).join("")}
      ${small.length ? `<div class="grid-3">${small.map(fieldHtml).join("")}</div>` : ""}
    </fieldset>`;
  }

  function wireDrops(root) {
    root.querySelectorAll(".drop input").forEach((inp) => {
      const out = inp.parentElement.querySelector(".drop__files");
      inp.addEventListener("change", () => { out.textContent = [...inp.files].map((x) => x.name).join(", "); });
      ["dragenter", "dragover"].forEach((ev) => inp.addEventListener(ev, () => inp.parentElement.classList.add("over")));
      ["dragleave", "drop"].forEach((ev) => inp.addEventListener(ev, () => inp.parentElement.classList.remove("over")));
    });
  }

  function wireSessions(f) {
    const s = rep.sessions;
    const box = f.querySelector("#sessions");
    const add = f.querySelector("#ses-add");
    const del = f.querySelector("#ses-remove");
    const update = () => {
      const n = box.children.length;
      add.disabled = n >= s.max;
      del.disabled = n <= s.min;
    };
    add.addEventListener("click", () => {      // append, so files already chosen in other blocks stay
      box.insertAdjacentHTML("beforeend", sessionBlock(box.children.length + 1));
      wireDrops(box.lastElementChild);
      update();
    });
    del.addEventListener("click", () => { if (box.children.length > s.min) box.lastElementChild.remove(); update(); });
    update();
  }

  function renderForm() {
    const f = $("run-form");
    const small = rep.fields.filter((x) => x.col === 3);
    const big = rep.fields.filter((x) => x.col !== 3);
    const s = rep.sessions;
    f.innerHTML = `
      <h2>${ml(rep.label)}</h2>
      <p class="form__small" style="margin:0 0 18px">${ml(rep.help)}</p>
      ${s ? `<div id="sessions">${Array.from({ length: s.min }, (_, k) => sessionBlock(k + 1)).join("")}</div>
        <div class="session-actions">
          <button type="button" class="btn btn--ghost" id="ses-add">${ml(s.add)}</button>
          <button type="button" class="btn btn--ghost" id="ses-remove">${ml(s.remove)}</button>
        </div>` : ""}
      ${rep.files.map((x) => `
        <label class="drop">
          <input type="file" name="${x.id}" accept="${x.accept}" ${x.multiple ? "multiple" : ""} required>
          <strong>${ml(x.label)}</strong><br><span data-i18n="portal.drop">${t("portal.drop")}</span>
          <div class="drop__files"></div>
        </label>`).join("")}
      ${big.filter((x) => x.id === "venue").map(fieldHtml).join("")}
      ${small.length ? `<div class="grid-3">${small.map(fieldHtml).join("")}</div>` : ""}
      ${big.filter((x) => x.id !== "venue").map(fieldHtml).join("")}
      <div class="alert alert--error" id="run-error" role="alert"></div>
      <div class="alert alert--info" id="run-info" role="status"></div>
      <button class="btn btn--primary" type="submit"><span class="spinner"></span><span data-i18n="portal.run">${t("portal.run")}</span></button>`;
    wireDrops(f);
    if (s) wireSessions(f);
  }

  function renderAll() { renderModules(); renderTabs(); renderForm(); }

  /* ---------- Shared report archive (Supabase table "reports" + private bucket "reports") ----------
     Every report is saved for the whole team, with the name of who ran it (filled in by the database).
     Set up once with supabase/reports-archive.sql. Without it (or in preview mode) the list falls back
     to "reports made in this browser session", like before. */
  const sb = window.VUB_AUTH && window.VUB_AUTH.client;
  let archive = null;          // rows from the shared archive; null = archive not available
  let myId = null;             // logged-in user's id: only your own reports can be deleted
  const fileUrls = {};         // path -> local blob URL, so a report is downloaded only once

  const repLabel = (m, r) => {
    const M = MODULES.find((x) => x.id === m);
    const R = M && M.reports.find((x) => x.id === r);
    return R ? ml(R.label) : esc(r);
  };
  const fmt = (iso) => new Date(iso).toLocaleString(lang() === "nl" ? "nl-BE" : "en-GB",
    { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

  function setListHeading(shared) {
    const h = $("reports-title"), p = $("reports-note");
    h.dataset.i18n = shared ? "portal.archive.title" : "portal.reports";
    p.dataset.i18n = shared ? "portal.archive.note" : "portal.reports.note";
    h.textContent = t(h.dataset.i18n); p.textContent = t(p.dataset.i18n);
  }

  function renderReports() {
    const ul = $("reports");
    const empty = `<li class="empty">${t("portal.reports.empty")}</li>`;
    if (archive) {
      ul.innerHTML = archive.length ? archive.map((r) => `
      <li><span><strong>${esc(r.file_name)}</strong><br>
        <small class="reports__meta">${repLabel(r.module, r.report)} · ${esc(fmt(r.created_at))}<br>
        ${t("portal.archive.by")} <b>${esc(r.created_by_name || r.created_by_email || "?")}</b></small></span>
      <span class="reports__act">
        <a href="#" data-open="${esc(r.path)}">${t("portal.open")}</a>
        <a href="#" data-dl="${esc(r.path)}" data-name="${esc(r.file_name)}">${t("portal.download")}</a>
        ${myId && r.created_by === myId ? `<a href="#" class="reports__del" data-del="${esc(r.id)}" data-path="${esc(r.path)}">${t("portal.archive.delete")}</a>` : ""}
      </span></li>`).join("") : empty;
      return;
    }
    ul.innerHTML = reports.length ? reports.map((r) => `
      <li><span>${esc(r.name)}<br><small style="color:var(--muted)">${esc(r.when)}</small></span>
      <span><a href="${r.url}" target="_blank" rel="noopener">${t("portal.open")}</a> ·
      <a href="${r.url}" download="${esc(r.name)}">${t("portal.download")}</a></span></li>`).join("") : empty;
  }

  async function loadArchive() {
    if (!sb || (currentUser && currentUser.preview)) { archive = null; setListHeading(false); renderReports(); return; }
    const { data: s } = await sb.auth.getSession();
    myId = s.session ? s.session.user.id : null;
    const { data, error } = await sb.from("reports").select("*").order("created_at", { ascending: false }).limit(300);
    if (error) {                                   // table not created yet: keep the session-only list
      archive = null; setListHeading(false); renderReports();
      say("portal-info", `${t("portal.archive.off")} (${error.code || ""} ${error.message || ""})`);
      return;
    }
    archive = data; setListHeading(true); renderReports();
  }

  // Upload the report file, then add its row (the database adds who ran it and when).
  async function saveReport(blob, name, form) {
    const safe = name.replace(/[^\w.\-]+/g, "_");
    const path = `${mod.id}/${rep.id}/${new Date().toISOString().slice(0, 10)}/${Date.now()}_${safe}`;
    const up = await sb.storage.from("reports").upload(path, blob, { contentType: blob.type || "text/html", upsert: false });
    if (up.error) throw up.error;
    const src = [...form.querySelectorAll("input[type=file]")].flatMap((i) => [...i.files].map((f) => f.name)).join(", ");
    const ins = await sb.from("reports").insert({ module: mod.id, report: rep.id, file_name: name, path, source_files: src })
      .select().single();
    if (ins.error) { await sb.storage.from("reports").remove([path]); throw ins.error; }
    fileUrls[path] = URL.createObjectURL(blob);
    archive.unshift(ins.data);
    renderReports();
  }

  async function onListClick(e) {
    const a = e.target.closest("a[data-open], a[data-dl], a[data-del]");
    if (!a || !archive) return;
    e.preventDefault();
    say("run-error", "");
    if (a.dataset.del) {
      if (!confirm(t("portal.archive.confirm"))) return;
      const { error } = await sb.from("reports").delete().eq("id", a.dataset.del);
      if (error) { say("run-error", `${t("portal.archive.delfail")} ${error.message}`); return; }
      await sb.storage.from("reports").remove([a.dataset.path]);
      archive = archive.filter((r) => r.id !== a.dataset.del);
      renderReports();
      return;
    }
    const path = a.dataset.open || a.dataset.dl;
    const w = a.dataset.open ? window.open("", "_blank") : null;   // open the tab now, so it is not blocked
    try {
      if (!fileUrls[path]) {
        const { data, error } = await sb.storage.from("reports").download(path);
        if (error) throw error;
        fileUrls[path] = URL.createObjectURL(data);
      }
      if (w) { w.location.href = fileUrls[path]; return; }
      const link = document.createElement("a");
      link.href = fileUrls[path]; link.download = a.dataset.name;
      document.body.appendChild(link); link.click(); link.remove();
    } catch (err) {
      if (w) w.close();
      say("run-error", `${t("portal.archive.openfail")} ${err.message}`);
    }
  }

  const say = (id, msg) => { const el = $(id); if (el) { el.textContent = msg; el.classList.toggle("show", Boolean(msg)); } };

  async function run(e) {
    e.preventDefault();
    const form = e.target;
    if (!form.reportValidity()) return;
    say("run-error", ""); say("run-info", "");
    if (!API) { say("run-error", t("portal.noapi")); return; }
    // Preview mode (localhost, no Supabase) sends a dummy token: a real server always refuses it.
    const token = currentUser && currentUser.preview ? "preview" : await window.VUB_AUTH.getToken();
    if (!token) { location.replace("login.html"); return; }

    const btn = form.querySelector("button[type=submit]");
    btn.classList.add("busy"); btn.disabled = true;
    say("run-info", t("portal.running"));
    try {
      const res = await fetch(`${API}/api/${mod.id}/${rep.id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: new FormData(form),
      });
      if (!res.ok) {
        let msg = `${res.status}`;
        try { msg = (await res.json()).detail || msg; } catch (x) { /* not json */ }
        throw new Error(msg);
      }
      const blob = await res.blob();
      const cd = res.headers.get("Content-Disposition") || "";
      const name = (cd.match(/filename="?([^"]+)"?/) || [])[1] || `${mod.id}_${rep.id}.html`;
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener");
      if (archive) {
        try {
          await saveReport(blob, name, form);
          say("run-info", t("portal.archive.saved"));
        } catch (err) {               // the report itself worked: keep it in the local list and say why it wasn't saved
          archive = null; setListHeading(false);
          reports.unshift({ name, url, when: new Date().toLocaleString() });
          renderReports();
          say("run-info", t("portal.done"));
          const why = /row-level security|violates/i.test(err.message || "") ? t("portal.archive.notteam") : err.message;
          say("run-error", `${t("portal.archive.savefail")} ${why}`);
        }
      } else {
        reports.unshift({ name, url, when: new Date().toLocaleString() });
        renderReports();
        say("run-info", t("portal.done"));
      }
    } catch (err) {
      say("run-info", "");
      // No answer at all (connection dropped: server restarting, asleep or out of memory) -> a clear message
      const lost = err instanceof TypeError || /failed to fetch|load failed|networkerror/i.test(err.message || "");
      say("run-error", lost ? t("portal.lost") : `${t("portal.failed")} ${err.message}`);
    } finally {
      btn.classList.remove("busy"); btn.disabled = false;
    }
  }

  async function checkApi() {
    const dot = $("api-dot"), label = $("api-status");
    const set = (cls, key) => { dot.className = `status-dot ${cls}`; label.dataset.i18n = key; label.textContent = t(key); };
    if (!API) { set("bad", "portal.api.none"); return; }
    set("", "portal.api.waking");
    try {
      const r = await fetch(`${API}/health`, { cache: "no-store" });
      set(r.ok ? "ok" : "bad", r.ok ? "portal.api.ok" : "portal.api.down");
    } catch (e) { set("bad", "portal.api.down"); }
  }

  document.addEventListener("langchange", () => {
    document.querySelectorAll(".ml").forEach((s) => { s.textContent = s.dataset[lang()] || s.dataset.en; });
    if ($("run-form") && rep) { // selects: rebuild option text only
      rep.fields.filter((f) => f.type === "select").forEach((f) => {
        const sel = document.getElementById(`fld-${f.id}`);
        if (sel) [...sel.options].forEach((o, i) => { const l = f.options[i][1]; if (typeof l !== "string") o.textContent = l[lang()] || l.en; });
      });
    }
    renderReports();
  });

  window.VUB_AUTH.ready.then((user) => {
    if (!user) return;
    currentUser = user;
    $("user-email").textContent = user.email;
    renderAll();
    $("run-form").addEventListener("submit", run);
    $("reports").addEventListener("click", onListClick);
    checkApi();
    loadArchive();
  });
})();
