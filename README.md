# Linqore website

Static site for Linqore (product design, embedded systems and PCB design), ready for **Cloudflare Workers**.
There is no build step: everything that gets published is in the `public/` folder.

## Folder layout
| Path | Purpose |
|---|---|
| `public/index.html` | The website: page content, styles and the hero illustration |
| `public/js/site.js` | All site behaviour: menu, pop-ups, portfolio, contact and booking forms, animations |
| `public/assets/js/gsap-3.12.5.min.js` | Animation library (GSAP), served from your own site |
| `public/assets/fonts/` | Self-hosted fonts: Sora, Plus Jakarta Sans, JetBrains Mono (SIL Open Font License) |
| `public/assets/img/` | Logo and portfolio images |
| `public/privacy.html` | Privacy notice (served at `/privacy`) |
| `public/404.html` | Branded "page not found" page (Cloudflare uses it automatically) |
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
2. Find and replace `https://lq.schoolsstudents.workers.dev` with your domain in `public/index.html`, `public/privacy.html`, `public/robots.txt` and `public/sitemap.xml`, then deploy again.
3. Optional: in Cloudflare, add a redirect from `www` to the main domain (or the other way round) so there is only one address.

## Editing notes
- **Booking calendar:** to embed a Cal.com calendar instead of the request form, set `BOOKING_URL` near the booking section of `public/js/site.js` (for example `'https://cal.com/linqore/consultation'`). Cal.com is already allowed by the security policy.
- **Analytics:** Cloudflare Web Analytics can be turned on in the Cloudflare dashboard (**Analytics & Logs → Web Analytics**). The security policy already allows it. If you add any other outside service (Google Analytics, a chat widget, a form service), add its domain to the `Content-Security-Policy` line in `public/_headers`, or the browser will block it.
- **Caching:** files under `/assets/` are cached by browsers for a year, so give a new file a new name when you change it (for example `gsap-3.13.0.min.js`, or a new image name). `index.html` and `js/site.js` are always re-checked, so edits to them show up straight away.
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

## Portfolio page

`public/portfolio.html` is generated from `public/index.html`, so the project cards and pop-ups are only ever edited in one place. After changing anything in `index.html`, run:

```bash
python3 tools/build_portfolio.py
```

The home page shows the first four project cards (two product designs, then two PCB boards). The portfolio page shows every card, grouped into Product design and PCB design.
