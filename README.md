# VUB Sailing website

Live at **https://vubsailing.com** (domain at Cloudflare, DNS only → GitHub Pages; `CNAME` file in this folder).

Plain HTML, CSS and JavaScript. No build step, nothing to install. This folder **is** the public GitHub repository.

## How it fits together

```
 Visitor / sponsor ──> GitHub Pages (this folder, PUBLIC)
                          index · team · partners · contact (mailto form)
 Coach (Kostas) ─────> login.html ──> Supabase Auth (email + password, no public sign-up)
                          portal.html ──(file + login token)──> Render: analysis server (PRIVATE repo)
                                                                   checks the token with Supabase
                                                                   runs the Python analysis
                          <──────────── HTML report only ──────────
```

**Why your code is safe:** the analysis code is only in the private repository and on Render. The website holds
no analysis code, only a form. Anyone can read `portal.html`. That's fine, because without a valid login the
server refuses every request (tested: no token = 401).

## Files

| File | What |
|---|---|
| `index.html`, `team.html`, `partners.html`, `contact.html` | public pages (Dutch text lives here; Dutch is the default language) |
| `login.html`, `portal.html` | coach area (`noindex`, blocked in `robots.txt`) |
| `assets/js/i18n.js` | **all English text** (+ Dutch for messages that only exist in JavaScript) |
| `assets/js/main.js` | header, footer and menu for every page, language toggle, contact form |
| `assets/js/config.js` | Supabase URL + anon key + server address (public values) |
| `assets/js/modules.js` | which boat classes and report types the portal shows |
| `assets/js/auth.js`, `portal.js` | login and portal logic |
| `assets/css/style.css` | the whole look (colors at the top) |

### Common edits
- **Change a text:** Dutch in the HTML file, English in `assets/js/i18n.js` (same `data-i18n` key).
- **Logo:** only the official `assets/img/logo.png`, never recolored (VUB logo rules).
- **Copy rules:** nothing that suggests changing equipment (Nacra 17 class rules); see `copy/brand-kit.md`.
- **Add a page:** copy `team.html`, change the content, add it to `NAV` at the top of `assets/js/main.js`.
- **Add a boat class to the portal:** add it in `assets/js/modules.js` + `server/modules/<class>.py` on the server.
- **Contact form:** opens the visitor's own email app, addressed to the email in `main.js` (`SITE.email`).
  Nothing is stored. To store messages later: a Supabase table + one insert in `initContactForm()`.

## Preview on your computer
Use the Preview in Claude Code, or in a terminal inside this folder:
```powershell
py -m http.server 4173
```
then open http://localhost:4173. Without Supabase filled in, `portal.html` opens in a **preview mode** on
localhost only, so you can see the layout.

---

## Going live: step by step (about 1 hour the first time)

### 1. GitHub: two repositories
1. Make a free account at github.com and install **GitHub Desktop** (no terminal needed).
2. **Public repo `vub-sailing-website`:** GitHub Desktop → *Add local repository* → choose this `website` folder →
   *create a repository* → *Publish repository* → **untick "Keep this code private"**.
3. **Private repo `vub-sailing-analysis`:** same, with the folder
   `Data analysis/VUB Sailing (adhv Claude code)` → *Publish* → **keep "Keep this code private" TICKED**.
   Its `.gitignore` keeps raw data, uploads, reports and `_archive` out of GitHub.
   Check on github.com that the repo shows a 🔒 *Private* label.

### 2. GitHub Pages (as in the tutorial)
Repo `vub-sailing-website` → Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save.
After a minute the site is at `https://<your-username>.github.io/vub-sailing-website/`.

### 3. Supabase (login)
1. supabase.com → New project, region **Frankfurt (eu-central-1)**.
2. Authentication → Sign In / Providers → Email: **turn off "Allow new users to sign up"**.
3. Authentication → Users → *Add user* → *Create new user*: Kostas's email + a password, tick *Auto confirm*.
4. Authentication → URL Configuration: *Site URL* = your live site, and add
   `https://<your-domain>/login.html` to *Redirect URLs* (for "forgot password").
5. Project Settings → API: copy the **Project URL** and the **anon / publishable** key into
   `assets/js/config.js`. Never use the `service_role` / secret key in the website.

### 4. Render (analysis server, from the PRIVATE repo)
1. render.com → sign up with GitHub → give Render access to **only** `vub-sailing-analysis`.
2. New → *Blueprint* → pick `vub-sailing-analysis` (it reads `render.yaml`).
3. Fill in the environment variables:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`: same as above
   - `ALLOWED_EMAILS`: e.g. `lucas.claeyssens1@gmail.com,kostas@...`
   - `ALLOWED_ORIGINS`: `https://<your-username>.github.io,https://<your-domain>`
4. Copy the address Render gives (`https://vub-sailing-analysis.onrender.com`) into `API_URL` in `config.js`,
   commit + push the website. The portal's dot turns green when the server answers.

### 5. Own domain (optional, ±€15/year)
Follow the tutorial from 10:51: buy the domain, add the four GitHub Pages **A records** + a `www` **CNAME** to
`<your-username>.github.io`, enter the domain under Settings → Pages, tick *Enforce HTTPS*. Then update the Supabase
URLs and `ALLOWED_ORIGINS`, and fill in `og:url` in `index.html`.

## Good to know
- **Render free tier sleeps** after 15 minutes without use. The first analysis then waits ~1 minute (the portal
  says so). Upgrading to *Starter* (~$7/month) removes that.
- **Render's disk is wiped on every restart/deploy.** Each report works on its own, but the "history" in session
  reports (comparisons with earlier sessions) only knows sessions run since the last restart. When that matters:
  a Render persistent disk (paid) or storing the logbook in Supabase.
- **Contact email** (`info@vubsailing.com`, forwarded to Gmail via Cloudflare Email Routing) is public on the site: expect some spam. Change it in
  `main.js` (`SITE.email`) and `contact.html`.
- **Photo credits:** the footer credits Sailing Energy / World Sailing. Check which photographer took which photo.
- **Partner logos** are not used until each partner sends theirs with permission.
