/* VUB Sailing: coach login with Supabase Auth.
   The website only holds the login form. Real protection happens on the analysis server,
   which checks the login token with Supabase on every request. */
(function () {
  const cfg = window.VUB_CONFIG || {};
  const configured = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const isLocal = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  const t = (k) => window.VUB.t(k);
  const client = configured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

  // show(el, key): message by i18n key, so it follows the language toggle. show(el, "") hides it.
  const show = (el, key, raw) => {
    if (!el) return;
    if (key && !raw) { el.dataset.i18n = key; el.textContent = t(key); } else { delete el.dataset.i18n; el.textContent = key || ""; }
    el.classList.toggle("show", Boolean(key));
  };

  async function getToken() {
    if (!client) return null;
    const { data } = await client.auth.getSession();
    return data.session ? data.session.access_token : null;
  }

  /* ---------- Login page ---------- */
  async function initLogin() {
    const form = document.getElementById("login-form");
    if (!form) return;
    const err = document.getElementById("login-error");
    const info = document.getElementById("login-info");
    const btn = form.querySelector("button[type=submit]");

    if (!configured) { show(info, "login.notconfigured"); btn.disabled = true; return; }

    // Coming back from a "reset password" email: ask for the new password.
    client.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") showNewPassword(form, err, info);
    });
    if (location.hash.includes("type=recovery")) return;

    const { data } = await client.auth.getSession();
    if (data.session) { location.replace("portal.html"); return; }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      show(err, ""); show(info, "");
      btn.classList.add("busy"); btn.disabled = true;
      const { error } = await client.auth.signInWithPassword({
        email: form.email.value.trim(),
        password: form.password.value,
      });
      btn.classList.remove("busy"); btn.disabled = false;
      if (error) { show(err, "login.error"); return; }
      location.replace("portal.html");
    });

    document.getElementById("forgot").addEventListener("click", async (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      if (!email) { show(err, "login.forgot.need"); form.email.focus(); return; }
      await client.auth.resetPasswordForEmail(email, { redirectTo: location.href.split("#")[0] });
      show(err, "");
      show(info, "login.forgot.sent");
    });
  }

  function showNewPassword(form, err, info) {
    form.innerHTML = `
      <div class="field"><label for="n-pass">${t("login.newpass")}</label>
      <input id="n-pass" type="password" minlength="10" required autocomplete="new-password"></div>
      <button class="btn btn--primary" type="submit" style="width:100%">${t("login.newpass.btn")}</button>`;
    form.onsubmit = async (e) => {
      e.preventDefault();
      const { error } = await client.auth.updateUser({ password: document.getElementById("n-pass").value });
      if (error) { show(err, error.message, true); return; }
      show(info, "login.newpass.ok");
      setTimeout(() => location.replace("portal.html"), 1200);
    };
  }

  /* ---------- Portal guard ---------- */
  async function guardPortal() {
    const app = document.getElementById("portal-app");
    if (!app) return null;
    if (!configured) {
      if (!isLocal) { location.replace("login.html"); return null; }
      // Local preview without Supabase: show the portal so the layout can be checked.
      document.body.classList.add("authed");
      show(document.getElementById("portal-info"), "portal.preview");
      return { email: "preview@localhost", preview: true };
    }
    const { data } = await client.auth.getSession();
    if (!data.session) { location.replace("login.html"); return null; }
    client.auth.onAuthStateChange((event, session) => { if (!session) location.replace("login.html"); });
    document.body.classList.add("authed");
    document.getElementById("logout").addEventListener("click", async () => {
      await client.auth.signOut();
      location.replace("login.html");
    });
    return { email: data.session.user.email, preview: false };
  }

  window.VUB_AUTH = { client, configured, getToken, ready: guardPortal() };
  initLogin();
})();
