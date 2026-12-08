# Linqore website: Cloudflare Pages deployment

## Files in this folder
| File | Purpose |
|---|---|
| index.html | The website (all styles, scripts and images included) |
| assets/gsap.min.js | Animation library, served from your own site |
| 404.html | Branded "page not found" page (Cloudflare uses it automatically) |
| favicon.svg, apple-touch-icon.png, icon-512.png, site.webmanifest | Browser and phone icons |
| og-image.jpg | Preview image shown when the link is shared on WhatsApp, LinkedIn, Facebook, X |
| robots.txt, sitemap.xml | Help Google find and index the site |
| _headers | Security headers and caching rules for Cloudflare |

## Deploy (about 5 minutes)
1. Log in at https://dash.cloudflare.com, then go to **Workers & Pages → Create → Pages → Upload assets**.
2. Name the project **linqore** (this gives you https://linqore.pages.dev).
3. Drag in **the contents of this folder** (not the zip itself), then click **Deploy site**.

## Using your own domain (for example linqore.com)
1. In the Pages project, open **Custom domains → Set up a custom domain** and follow the steps.
2. The site files currently use `https://linqore.pages.dev`. Replace it with your domain in:
   - index.html (canonical link, og:url, og:image, twitter:image and the business data block)
   - robots.txt
   - sitemap.xml
   Use find and replace for `https://linqore.pages.dev`, then upload again.
   If you used a different project name in step 2, replace it the same way.

## After launch
- Add the site in **Google Search Console** and submit `sitemap.xml`.
- Create a free **Google Business Profile** for Linqore in Islamabad.
- Test the share preview: paste your link into a WhatsApp chat to yourself.
