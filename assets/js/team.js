/* VUB Sailing: team portal – sections, team documents (per folder), access log.
   Who sees what comes from Supabase (set up with supabase/team-documents.sql):
     team_members.analysis -> the "Data-analyse" section;  team_members.is_admin -> manage folders/files/access + log.
   Files are NEVER fetched from Supabase directly: they come through the analysis server (API_URL /api/docs/<id>),
   which checks access, puts the viewer's name on every PDF page and logs the access. */
(function () {
  const cfg = window.VUB_CONFIG || {};
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
  const API = (cfg.API_URL || (isLocal && localStorage.getItem("vubsailing.devApi")) || "").replace(/\/$/, "");
  const sb = window.VUB_AUTH && window.VUB_AUTH.client;
  const t = (k) => window.VUB.t(k);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lang = () => document.documentElement.lang;
  const fmtDate = (iso) => new Date(iso).toLocaleString(lang() === "nl" ? "nl-BE" : "en-GB",
    { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const fmtSize = (b) => (b == null ? "" : b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} kB`);
  const say = (id, msg) => { const el = $(id); if (el) { el.textContent = msg || ""; el.classList.toggle("show", Boolean(msg)); } };

  let me = null;            // own team_members row (null = not on the team list / not set up)
  let folders = [];
  let current = null;       // selected folder
  let docs = [];
  let members = [];         // admins only: everyone on the team list

  /* ---------- sections ---------- */
  function showSection(sec) {
    document.querySelectorAll("#ptabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.sec === sec)));
    document.querySelectorAll(".psec").forEach((s) => { s.hidden = s.id !== `sec-${sec}`; });
    try { sessionStorage.setItem("vubsailing.sec", sec); } catch (e) { /* private mode */ }
    if (sec === "log") loadLog();
  }

  function setupSections(analysis) {
    const avail = [];
    if (me) avail.push("docs");
    if (analysis) avail.push("analysis");
    if (me && me.is_admin) avail.push("log");
    document.querySelectorAll("#ptabs button").forEach((b) => { b.hidden = !avail.includes(b.dataset.sec); });
    $("ptabs").hidden = avail.length < 2;
    document.querySelectorAll(".admin-only").forEach((el) => { el.hidden = !(me && me.is_admin); });
    let start = null;
    try { start = sessionStorage.getItem("vubsailing.sec"); } catch (e) { /* ignore */ }
    showSection(avail.includes(start) ? start : avail[0] || "analysis");
    $("ptabs").addEventListener("click", (e) => { const b = e.target.closest("button[data-sec]"); if (b) showSection(b.dataset.sec); });
  }

  /* ---------- folders and documents ---------- */
  async function loadFolders(keepId) {
    const { data, error } = await sb.from("doc_folders").select("*").order("sort").order("name");
    if (error) { say("docs-error", `${t("tp.err.load")} ${error.message}`); return; }
    folders = data;
    current = folders.find((f) => f.id === keepId) || folders[0] || null;
    renderFolders();
    await loadDocs();
  }

  function renderFolders() {
    $("folders").innerHTML = folders.length ? folders.map((f) => `
      <li><button type="button" data-id="${esc(f.id)}" aria-current="${current && f.id === current.id}">${esc(f.name)}</button></li>`).join("")
      : `<li class="empty">${t(me && me.is_admin ? "tp.folders.none.admin" : "tp.folders.none")}</li>`;
  }

  async function loadDocs() {
    $("access-panel").hidden = true;
    $("admin-bar").hidden = !(me && me.is_admin && current);
    if (!current) {
      $("folder-head").innerHTML = `<h2>${t("tp.sec.docs")}</h2>`;
      $("doc-list").innerHTML = `<li class="empty">${t(me && me.is_admin ? "tp.folders.none.admin" : "tp.folders.none")}</li>`;
      return;
    }
    $("folder-head").innerHTML = `<h2>${esc(current.name)}</h2>${current.description ? `<p class="form__small">${esc(current.description)}</p>` : ""}`;
    const { data, error } = await sb.from("documents").select("*").eq("folder_id", current.id).order("uploaded_at", { ascending: false });
    if (error) { say("docs-error", `${t("tp.err.load")} ${error.message}`); return; }
    docs = data;
    renderDocs();
  }

  function renderDocs() {
    $("doc-list").innerHTML = docs.length ? docs.map((d) => `
      <li><span><strong>${esc(d.name)}</strong><br>
        <small class="reports__meta">${esc(fmtSize(d.size))} · ${esc(fmtDate(d.uploaded_at))}${d.uploaded_by_name ? ` · ${esc(d.uploaded_by_name)}` : ""}</small></span>
      <span class="reports__act">
        <a href="#" data-open="${esc(d.id)}">${t("portal.open")}</a>
        <a href="#" data-dl="${esc(d.id)}" data-name="${esc(d.name)}">${t("portal.download")}</a>
        ${me && me.is_admin ? `<a href="#" class="reports__del" data-del="${esc(d.id)}">${t("portal.archive.delete")}</a>` : ""}
      </span></li>`).join("") : `<li class="empty">${t("tp.docs.empty")}</li>`;
  }

  // Open / download: always through the server (watermark + log)
  async function fetchDoc(id, download) {
    const token = await window.VUB_AUTH.getToken();
    if (!token) { location.replace("login.html"); return null; }
    if (!API) throw new Error(t("portal.noapi"));
    const res = await fetch(`${API}/api/docs/${encodeURIComponent(id)}?download=${download ? 1 : 0}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) {
      let msg = `${res.status}`;
      try { msg = (await res.json()).detail || msg; } catch (x) { /* not json */ }
      throw new Error(msg);
    }
    return res.blob();
  }

  async function onDocClick(e) {
    const a = e.target.closest("a[data-open], a[data-dl], a[data-del]");
    if (!a) return;
    e.preventDefault();
    say("docs-error", "");
    if (a.dataset.del) { await deleteDoc(a.dataset.del); return; }
    const w = a.dataset.open ? window.open("", "_blank") : null;   // open the tab now, so it is not blocked
    if (w) w.document.write(`<p style="font-family:sans-serif;padding:20px">${esc(t("tp.opening"))}</p>`);
    say("docs-info", t("tp.opening"));
    try {
      const blob = await fetchDoc(a.dataset.open || a.dataset.dl, !a.dataset.open);
      if (!blob) { if (w) w.close(); return; }
      const url = URL.createObjectURL(blob);
      if (w) { w.location.href = url; }
      else {
        const link = document.createElement("a");
        link.href = url; link.download = a.dataset.name;
        document.body.appendChild(link); link.click(); link.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      say("docs-info", "");
    } catch (err) {
      if (w) w.close();
      say("docs-info", "");
      say("docs-error", `${t("tp.err.open")} ${err.message}`);
    }
  }

  /* ---------- admin: folders, uploads, access ---------- */
  async function addFolder(e) {
    e.preventDefault();
    const name = e.target.name.value.trim();
    if (!name) return;
    const { data, error } = await sb.from("doc_folders").insert({ name, sort: folders.length }).select().single();
    if (error) { say("docs-error", `${t("tp.err.save")} ${error.message}`); return; }
    e.target.reset();
    await loadFolders(data.id);
  }

  async function deleteFolder() {
    if (!current || !confirm(t("tp.folder.confirm").replace("{name}", current.name))) return;
    const paths = docs.map((d) => d.path);
    const { error } = await sb.from("doc_folders").delete().eq("id", current.id);
    if (error) { say("docs-error", `${t("tp.err.save")} ${error.message}`); return; }
    if (paths.length) await sb.storage.from("documents").remove(paths);
    await loadFolders();
  }

  async function upload(e) {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length || !current) return;
    say("docs-error", "");
    let done = 0;
    for (const f of files) {
      say("docs-info", `${t("tp.uploading")} ${f.name} (${done + 1}/${files.length})`);
      const safe = f.name.replace(/[^\w.\-]+/g, "_");
      const path = `${current.id}/${Date.now()}_${safe}`;
      const up = await sb.storage.from("documents").upload(path, f, { contentType: f.type || "application/octet-stream", upsert: false });
      if (up.error) { say("docs-error", `${f.name}: ${up.error.message}`); continue; }
      const ins = await sb.from("documents").insert({ folder_id: current.id, name: f.name, path, size: f.size, content_type: f.type || null });
      if (ins.error) { await sb.storage.from("documents").remove([path]); say("docs-error", `${f.name}: ${ins.error.message}`); continue; }
      done++;
    }
    say("docs-info", done ? t("tp.uploaded").replace("{n}", done) : "");
    await loadDocs();
  }

  async function deleteDoc(id) {
    const d = docs.find((x) => x.id === id);
    if (!d || !confirm(t("tp.doc.confirm").replace("{name}", d.name))) return;
    const { error } = await sb.from("documents").delete().eq("id", id);
    if (error) { say("docs-error", `${t("tp.err.save")} ${error.message}`); return; }
    await sb.storage.from("documents").remove([d.path]);
    await loadDocs();
  }

  async function toggleAccess() {
    const panel = $("access-panel");
    if (!panel.hidden) { panel.hidden = true; return; }
    if (!members.length) {
      const { data, error } = await sb.from("team_members").select("email,name").order("name");
      if (error) { say("docs-error", `${t("tp.err.load")} ${error.message}`); return; }
      members = data;
    }
    const { data: acc, error } = await sb.from("doc_folder_access").select("email").eq("folder_id", current.id);
    if (error) { say("docs-error", `${t("tp.err.load")} ${error.message}`); return; }
    const has = new Set(acc.map((r) => r.email));
    panel.innerHTML = `<p class="form__small" style="margin-top:0">${t("tp.access.note")}</p>
      <div class="access-list">${members.map((m) => `
        <label><input type="checkbox" value="${esc(m.email)}" ${has.has(m.email) ? "checked" : ""}> ${esc(m.name)} <small>${esc(m.email)}</small></label>`).join("")}</div>
      <button class="btn btn--primary" type="button" id="access-save">${t("tp.access.save")}</button>`;
    panel.hidden = false;
    $("access-save").addEventListener("click", async () => {
      const want = new Set([...panel.querySelectorAll("input:checked")].map((i) => i.value));
      const add = [...want].filter((m) => !has.has(m)).map((email) => ({ folder_id: current.id, email }));
      const del = [...has].filter((m) => !want.has(m));
      let err = null;
      if (add.length) err = (await sb.from("doc_folder_access").insert(add)).error || err;
      if (del.length) err = (await sb.from("doc_folder_access").delete().eq("folder_id", current.id).in("email", del)).error || err;
      if (err) { say("docs-error", `${t("tp.err.save")} ${err.message}`); return; }
      panel.hidden = true;
      say("docs-info", t("tp.access.saved").replace("{n}", want.size));
    });
  }

  /* ---------- access log (admins) ---------- */
  async function loadLog() {
    if (!(me && me.is_admin)) return;
    const box = $("log-table");
    const { data, error } = await sb.from("doc_access_log").select("*").order("at", { ascending: false }).limit(300);
    if (error) { box.innerHTML = `<p class="form__small">${esc(t("tp.err.load"))} ${esc(error.message)}</p>`; return; }
    box.innerHTML = data.length ? `<table class="log-table"><thead><tr>
        <th>${t("tp.log.when")}</th><th>${t("tp.log.who")}</th><th>${t("tp.log.doc")}</th><th>${t("tp.folders")}</th><th>${t("tp.log.what")}</th></tr></thead><tbody>
      ${data.map((r) => `<tr><td>${esc(fmtDate(r.at))}</td><td>${esc(r.name)}<br><small>${esc(r.email)}</small></td>
        <td>${esc(r.document_name)}</td><td>${esc(r.folder_name)}</td>
        <td>${esc(t(r.action === "download" ? "tp.log.download" : "tp.log.open"))}${r.watermarked ? ` · ${esc(t("tp.log.marked"))}` : ""}</td></tr>`).join("")}
      </tbody></table>` : `<p class="form__small">${t("tp.log.empty")}</p>`;
  }

  /* ---------- start ---------- */
  window.VUB_AUTH.ready.then(async (user) => {
    if (!user) return;
    let analysis = true;                       // preview / no team list yet: the analysis as before
    if (sb && !user.preview) {
      const { data, error } = await sb.from("team_members").select("*").eq("email", user.email.toLowerCase()).maybeSingle();
      if (!error && data && "analysis" in data) { me = data; analysis = Boolean(data.analysis); }
    }
    setupSections(analysis);
    if (!me) return;
    $("folders").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-id]");
      if (!b) return;
      current = folders.find((f) => f.id === b.dataset.id);
      renderFolders(); say("docs-error", ""); say("docs-info", "");
      loadDocs();
    });
    $("doc-list").addEventListener("click", onDocClick);
    if (me.is_admin) {
      $("new-folder").addEventListener("submit", addFolder);
      $("doc-upload").addEventListener("change", upload);
      $("folder-access").addEventListener("click", toggleAccess);
      $("folder-delete").addEventListener("click", deleteFolder);
    }
    document.addEventListener("langchange", () => { renderFolders(); if (current) renderDocs(); });
    loadFolders();
  });
})();
