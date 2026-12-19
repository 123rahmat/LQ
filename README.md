# Linqore website

Static site for Linqore (product design, embedded systems and PCB design), ready for **Cloudflare Workers**.
Everything that gets published is in the `public/` folder. The pages are generated from one source file, `src/site.html` (see **Editing the pages** below).

## Folder layout
| Path | Purpose |
|---|---|
| `src/site.html` | **The source**: every section, the header, footer, pop-ups and all styles, in one file |
| `tools/build_pages.py` | Builds the pages and the stylesheet in `public/` from `src/site.html` |
| `public/index.html`, `services.html`, `process.html`, `about.html`, `contact.html` | The generated pages (`/`, `/services`, `/process`, `/about`, `/contact`): do not edit by hand |
| `public/assets/css/site-*.css` | The generated shared stylesheet |
| `public/js/site.js` | All site behaviour: menu, pop-ups, project cards, contact and booking forms, animations |
| `public/assets/js/gsap-3.12.5.min.js` | Animation library (GSAP), served from your own site |
| `public/assets/js/lenis-*.min.js` | Smooth scrolling on desktop (Lenis, MIT License) |
| `public/assets/fonts/` | Self-hosted fonts: Sora, Plus Jakarta Sans, JetBrains Mono (SIL Open Font License) |
| `public/assets/img/` | Logo and project images |
| `public/privacy.html` | Privacy notice (served at `/privacy`) |
| `public/404.html` | Branded "page not found" page (Cloudflare uses it automatically) |
| `public/_redirects` | Sends the old `/portfolio` address to `/services` |
| `public/_headers` | Security headers (including a Content Security Policy) and caching rules |
| `public/favicon.svg`, `apple-touch-icon.png`, `icon-512.png`, `site.webmanifest` | Browser and phone icons |
| `public/og-image.jpg` | Preview image for WhatsApp, LinkedIn, Facebook, X |
| `public/robots.txt`, `public/sitemap.xml` | Help Google find and index the site |
| `wrangler.toml` | Cloudflare Worker settings: serves the `public` folder, with `404.html` for unknown pages |

## Deploy
The site deploys as a **Cloudflare Worker with static assets** (configured in `wrangler.toml`). No build step is needed.

### Connect this GitHub repository (every push redeploys)
1. Log in at https://dash.cloudflare.com and open **Workers & Pages → Create → Import a repository**.
2. Choose this repository and the branch you want live.
3. Leave the **build command** empty. The **deploy command** is `npx wrangler deploy` (the default).
4. The Worker name must match `name` in `wrangler.toml` (currently `lq`). If you named the Worker differently, change `name` in `wrangler.toml` to match.

Your site is then live at `https://lq.schoolsstudents.workers.dev`, or at your own domain once you add one.

### Command line
```bash
npx wrangler deploy
```

## Using your own domain (for example linqore.com)
1. In the Worker, open **Settings → Domains & Routes → Add → Custom domain** and follow the steps.
2. Find and replace `https://lq.schoolsstudents.workers.dev` with your domain in `src/site.html`, `tools/build_pages.py`, `public/privacy.html`, `public/robots.txt` and `public/sitemap.xml`, then deploy again.
3. Optional: in Cloudflare, add a redirect from `www` to the main domain (or the other way round) so there is only one address.

## Editing notes
- **Booking calendar:** to embed a Cal.com calendar instead of the request form, set `BOOKING_URL` near the booking section of `public/js/site.js` (for example `'https://cal.com/linqore/consultation'`). Cal.com is already allowed by the security policy.
- **Analytics:** Cloudflare Web Analytics can be turned on in the Cloudflare dashboard (**Analytics & Logs → Web Analytics**). The security policy already allows it. If you add any other outside service (Google Analytics, a chat widget, a form service), add its domain to the `Content-Security-Policy` line in `public/_headers`, or the browser will block it.
- **Caching:** files under `/assets/` are cached by browsers for a year, so give a new file a new name when you change it (for example `gsap-3.13.0.min.js`, or a new image name). The pages and `js/site.js` are always re-checked, so edits to them show up straight away.
- When you change the page, update `<lastmod>` in `public/sitemap.xml`.

## Test locally
```bash
npx wrangler dev
```
This applies `_headers` and the 404 page exactly as Cloudflare does.

## After launch
- Add the site in **Google Search Console** and submit `sitemap.xml`.
- Create a free **Google Business Profile** for Linqore in Islamabad.
- Test the share preview: paste your link into a WhatsApp chat to yourself.

## Editing the pages

All pages come from `src/site.html`, so a card, a pop-up or a style is only ever edited in one place. After changing it, run:

```bash
python3 tools/build_pages.py
```

and commit the files it writes in `public/`. The script builds:

| Page | Contents |
|---|---|
| `/` | Hero, what we do (the three services), how we build, how we work, four projects, who we are, call to action |
| `/services` | Product design, embedded systems and PCB design, each with its own projects; building the product; what we can build |
| `/process` | The six steps and the FAQ (with its Google FAQ data) |
| `/about` | The studio |
| `/contact` | Enquiry form, video call booking and direct contact |

The page titles, descriptions and headers for each page are set near the bottom of `tools/build_pages.py`. Old one-page links such as `/#contact` or `/#dongle` are sent to the matching new page automatically.
