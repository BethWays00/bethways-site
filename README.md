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

The site is entirely static, so any host works. Two that cost nothing:

- **GitHub Pages** — push this repo, then Settings → Pages → deploy from branch `main`, root folder.
- **Cloudflare Pages** — connect the repo, leave the build command empty, set the output directory to `/`.

After the first deploy, two values in `index.html` need the real domain: the `og:image` / `twitter:image` URLs must become absolute (social networks do not resolve relative paths), and a `<link rel="canonical">` should be added to the head.

## Known constraints

- **Hash routing means search engines see one page.** All 14 views live at `index.html#something`, and crawlers treat fragments as the same document. The sitemap therefore lists one URL. Making each section separately indexable would mean splitting into real `.html` files.
- **Certificate PDFs and CVs are public.** The CVs have the phone number removed; everything else is as issued.
- The `download` attribute is ignored across origins, so PDF links open in-tab on some hosts.
