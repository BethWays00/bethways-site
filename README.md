# bethways-site

The personal website and Bethways venture hub of **Elizabeth Ojoye Ayomide**, also known as **Beth**: founder of Bethways, and its three live arms (BIBLIOS, ENKAI, Thoth Academia).

**Live site: https://bethways.netlify.app**

Static site. No build step, no framework, no dependencies to install. Open `index.html` and it works.

## Structure

```
index.html            every page lives here (14 sections, hash-routed)
404.html              branded not-found page
robots.txt            crawler rules + sitemap pointer
sitemap.xml           indexable URLs
site.webmanifest      app icon / name metadata
netlify.toml          Netlify publish settings, security headers, cache rules
assets/
  css/styles.css      all styling, design tokens at the top
  js/main.js          theme, mobile menu, hash router, scroll reveal
  img/                emblem, portrait, favicons, icons, og-image
  img/ventures/       BIBLIOS, ENKAI and Thoth marks
  cv/                 three CV versions (phone number redacted)
  certs/              certificate PDFs for Anthropic, WIPO, YNW
```

Total weight is about 1.5 MB, of which roughly 1 MB is the downloadable PDFs. The page itself is well under 100 KB.

## Previewing locally

Opening `index.html` directly from disk mostly works, but a few things behave differently over `file://` (the `download` attribute on PDF links, for one). To preview faithfully:

```powershell
python -m http.server 8000
```

Then visit `http://127.0.0.1:8000/index.html`.

## Editing content

Everything is in `index.html`. Pages are `<section class="page" id="…">` blocks, and the navigation links to them by fragment — `#about`, `#cv`, `#credentials`, and so on.

- **Adding a page** requires three things: the section, a nav link, and an entry in `PARENT_PAGES` inside `assets/js/main.js` if it belongs to a venture.
- **Colours** are CSS custom properties at the top of `styles.css`, defined once for light and once under `html.dark`. Change a token there rather than a component rule.
- **Journal posts** are sections with a `journal-` prefix (`#journal-letters`, `#journal-rats`, `#journal-biolab`), listed by the teaser cards on `#journal`.

## Deploying

The site is entirely static, so any host works. It is deployed on **Netlify** and currently served from **https://bethways.netlify.app**.

### Why Netlify rather than GitHub Pages

GitHub's terms do not permit Pages to host "your online business, e-commerce site, or any other website that is primarily directed at either facilitating commercial transactions". This site fronts three ventures, so Pages is a future problem. Netlify has no such restriction, gives a preview URL per commit, and supports custom headers — which Pages cannot do at all.

### 1. Push the repo

Already done: `origin` points at `https://github.com/BethWays00/bethways-site.git`, branch `main`.

```powershell
git push
```

### 2. Connect Netlify

*Add new site* → *Import an existing project* → GitHub → `bethways-site`.

`netlify.toml` already declares the settings, so the UI values are read from it:

- Build command: **empty**
- Publish directory: **`.`**

The first deploy produces a `https://<name>.netlify.app` URL you can check immediately.

### 3. Attach bethways.com (optional)

Netlify → **Domain management** → *Add a domain* → `bethways.com`. It will tell you which DNS records to create; for an apex domain via Netlify DNS that means changing nameservers at your registrar. TLS is provisioned automatically once DNS resolves.

### Fallback: GitHub Pages

If you ever need it, the repo works there too — but you must add a `CNAME` file containing `bethways.com` first, or Pages will serve the `github.io` URL and ignore the custom domain. Delete `netlify.toml` in that case; it is inert on Pages.

### Notes on the URLs

Absolute URLs are baked in for `bethways.netlify.app`: the canonical link, `og:url`, `og:image`, `twitter:image`, the JSON-LD `url`/`image`, `robots.txt` and `sitemap.xml`. All live in `index.html`, `robots.txt` and `sitemap.xml`, so search for `bethways.netlify.app` if the host ever changes.

These were previously pointed at `bethways.com`, a domain that is not attached yet, which meant link previews on WhatsApp, LinkedIn and X rendered without an image. They now point at the live host so previews work today.

If `bethways.com` is ever attached, update those same seven places back to the custom domain in one pass.

### Security headers

`netlify.toml` sets `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `X-Frame-Options`, plus cache rules (long for `/assets/*`, none for HTML).

The CSP allows `'unsafe-inline'` for scripts and styles because the theme bootstrap is inline in `index.html` and `404.html`. If you ever move it to an external file, tighten that to a hash and remove `'unsafe-inline'`. The only permitted external origin is Google Fonts.

## Known constraints

- **Hash routing means search engines see one page.** All 14 views live at `index.html#something`, and crawlers treat fragments as the same document. The sitemap therefore lists one URL. Making each section separately indexable would mean splitting into real `.html` files.
- **Certificate PDFs and CVs are public.** The CVs have the phone number removed; everything else is as issued.
- The `download` attribute is ignored across origins, so PDF links open in-tab on some hosts.
