# bethways-site

The personal website of Elizabeth Ojoye Ayomide — research, applied AI, academic writing, and the BethWays venture family (BIBLIOS, ENKAI, Thoth Academia).

Static site. No build step, no framework, no dependencies to install. Open `index.html` and it works.

## Structure

```
index.html            every page lives here (14 sections, hash-routed)
404.html              branded not-found page
robots.txt            crawler rules + sitemap pointer
sitemap.xml           indexable URLs
site.webmanifest      app icon / name metadata
CNAME                 custom domain for GitHub Pages (bethways.com)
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

The site is entirely static, so any host works. It is set up for **GitHub Pages** with the domain **bethways.com**.

### 1. Push the repo

```powershell
git remote add origin https://github.com/BethWays00/bethways-site.git
git push -u origin main
```

Create the `bethways-site` repository on GitHub first (public, and do **not** let it add a README or `.gitignore` — this repo already has both).

### 2. Turn on Pages

Repository → **Settings** → **Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.

The site goes live at `https://bethways00.github.io/bethways-site/` within a minute or two.

### 3. Point bethways.com at it

The `CNAME` file in the repo root already declares the domain. At your registrar, add:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `bethways00.github.io` |

Then in Settings → Pages, tick **Enforce HTTPS** once the certificate is issued (can take up to an hour after DNS propagates).

### Notes on the URLs

Absolute URLs are baked in for `bethways.com`: the canonical link, `og:url`, `og:image`, `twitter:image`, the JSON-LD `url`/`image`, `robots.txt` and `sitemap.xml`. All live in `index.html`, `robots.txt` and `sitemap.xml` — search for `bethways.com` if the domain ever changes.

## Known constraints

- **Hash routing means search engines see one page.** All 14 views live at `index.html#something`, and crawlers treat fragments as the same document. The sitemap therefore lists one URL. Making each section separately indexable would mean splitting into real `.html` files.
- **Certificate PDFs and CVs are public.** The CVs have the phone number removed; everything else is as issued.
- The `download` attribute is ignored across origins, so PDF links open in-tab on some hosts.
