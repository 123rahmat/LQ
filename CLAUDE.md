# Linqore site: notes for Claude

- Edit `src/site.html` (and `tools/build_pages.py` for page layout), then run `python3 tools/build_pages.py`. Never hand-edit the generated pages in `public/`.
- Deploying: Cloudflare Workers Builds (Worker `lq`) deploys the repository's default branch, `claude/exciting-johnson-xg32fb`, to production on every push. When the owner asks for the site to go live, fast-forward that branch to the finished work and push it, then check the "Workers Builds: lq" check run on the commit.
- Pushes to any other branch only make preview builds, and those currently fail on Cloudflare's side (the production build of the same files succeeds).
- Design system: one card for everything (`tile()` in the build script): picture or icon on top, short label and name, one round Explore button top left of the picture. No repeated content between sections; detail lives on the inner pages.
- Owner's standing rule: everything new must match the site's existing look and colours: navy backgrounds, cyan `#12c8ff` → blue `#1e90ff` accents, the same rounded glass cards, fonts and spacing (`--hg` heading gap, 20px / 14px card gap). WhatsApp green is used only on WhatsApp buttons. Every box should look modern and consistent: numbered steps in cyan circles, equal-size pill buttons, soft panels with 16px corners, no all-caps sentence-length labels, no typewriter (monospace) labels; form selects use the custom `.csel` dropdown from site.js.
- Business hours: Monday to Friday, 9 am – 5 pm Pakistan time (PKT, UTC+5); Saturday and Sunday closed.
- Contact is only the enquiry form (email or WhatsApp) and WhatsApp. There is no Zoom or call booking on the site: the owner arranges calls with clients on WhatsApp. Do not add booking back unless asked.
- WhatsApp and email appear only on the contact page (form buttons and contact list); elsewhere link to the contact page. The floating WhatsApp button sits bottom-right, in the same place on every page.
- Home hero: the same on every screen. Small numbered circles (1 lid, 2 chip, 3 board) ride on the moving parts (added in site.js), with the icon strip and dotted line below as the 1-2-3 key. No text labels on the picture.
- One rhythm: every main button is the same height, every eyebrow the same size, cards and panels use 22px corners.
