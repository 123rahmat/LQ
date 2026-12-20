# Linqore site: notes for Claude

- Edit `src/site.html` (and `tools/build_pages.py` for page layout), then run `python3 tools/build_pages.py`. Never hand-edit the generated pages in `public/`.
- Deploying: Cloudflare Workers Builds (Worker `lq`) deploys the repository's default branch, `claude/exciting-johnson-xg32fb`, to production on every push. When the owner asks for the site to go live, fast-forward that branch to the finished work and push it, then check the "Workers Builds: lq" check run on the commit.
- Pushes to any other branch only make preview builds, and those currently fail on Cloudflare's side (the production build of the same files succeeds).
- Design system: one card for everything (`tile()` in the build script): picture or icon on top, short label and name, one round Explore button top left of the picture. No repeated content between sections; detail lives on the inner pages.
- Owner's standing rule: everything new must match the site's existing look and colours: navy backgrounds, cyan `#12c8ff` → blue `#1e90ff` accents, the same rounded glass cards, fonts and spacing (`--hg` heading gap, 20px / 14px card gap). WhatsApp green is used only on WhatsApp buttons.
- Business hours: Monday to Friday, 9 am – 5 pm Pakistan time (PKT, UTC+5); Saturday and Sunday closed. The Zoom booking calendar (`public/js/site.js`) offers hourly calls from 9 am to 4 pm PKT on weekdays, shown in the visitor's chosen time zone. Setting `BOOKING_URL` there swaps in a Cal.com embed instead.
