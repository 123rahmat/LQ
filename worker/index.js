// Linqore Worker: the website is served straight from ./public.
// The old call-booking store (Durable Object "Slots") was removed; the
// migration in wrangler.toml deletes it on Cloudflare.
export default {
  async fetch(req, env) {
    return env.ASSETS.fetch(req);
  }
};
