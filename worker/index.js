// Linqore Worker: serves the static site from ./public and a tiny booking API,
// so a call time picked by one client is shown as booked to everyone else.
//   GET  /api/slots   -> { booked: [startTimeMs, ...] }
//   POST /api/book    { t, name, email, ref } -> { ok, token } | 409 taken
//   POST /api/cancel  { t, token }            -> { ok }
// Booking rules match the site: Monday to Friday, hourly starts 9:00 to 16:00
// Pakistan time (UTC+5, no daylight saving), at least 3 hours ahead, up to 62 days.
import { DurableObject } from 'cloudflare:workers';

const HOUR = 3600e3, DAY = 864e5, PKT = 5 * HOUR;
const json = (o, status = 200) => new Response(JSON.stringify(o), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

function validSlot(t, now) {
  if (!Number.isInteger(t) || t % HOUR !== 0) return false;
  const p = new Date(t + PKT), h = p.getUTCHours(), d = p.getUTCDay();
  if (d === 0 || d === 6 || h < 9 || h > 16) return false;
  return t > now + 3 * HOUR - 10 * 60e3 && t < now + 62 * DAY;
}

export class Slots extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS bookings(
      t INTEGER PRIMARY KEY, ref TEXT, name TEXT, email TEXT, ip TEXT, token TEXT, created INTEGER)`);
  }

  async fetch(req) {
    const url = new URL(req.url), now = Date.now();
    const ip = req.headers.get('cf-connecting-ip') || '';
    if (url.pathname === '/api/slots' && req.method === 'GET') {
      this.sql.exec('DELETE FROM bookings WHERE t < ?', now - 7 * DAY);
      const booked = this.sql.exec('SELECT t FROM bookings WHERE t > ? ORDER BY t', now).toArray().map(r => r.t);
      return json({ booked });
    }
    if (req.method !== 'POST') return json({ error: 'method' }, 405);
    let b;
    try { b = await req.json(); } catch { return json({ error: 'bad request' }, 400); }
    const t = Number(b.t);

    if (url.pathname === '/api/book') {
      const name = String(b.name || '').trim().slice(0, 120), email = String(b.email || '').trim().slice(0, 200);
      if (!validSlot(t, now)) return json({ error: 'slot' }, 400);
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'details' }, 400);
      const recent = this.sql.exec('SELECT COUNT(*) AS n FROM bookings WHERE ip = ? AND created > ?', ip, now - DAY).one().n;
      if (recent >= 3) return json({ error: 'limit' }, 429);
      if (this.sql.exec('SELECT 1 FROM bookings WHERE t = ?', t).toArray().length) return json({ error: 'taken' }, 409);
      const token = crypto.randomUUID();
      this.sql.exec('INSERT INTO bookings(t, ref, name, email, ip, token, created) VALUES (?,?,?,?,?,?,?)',
        t, String(b.ref || '').slice(0, 40), name, email, ip, token, now);
      return json({ ok: true, token });
    }
    if (url.pathname === '/api/cancel') {
      this.sql.exec('DELETE FROM bookings WHERE t = ? AND token = ?', t, String(b.token || ''));
      return json({ ok: true });
    }
    return json({ error: 'not found' }, 404);
  }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      if (req.method === 'POST') {
        const origin = req.headers.get('origin');
        if (origin && new URL(origin).host !== url.host) return json({ error: 'origin' }, 403);
      }
      const stub = env.SLOTS.get(env.SLOTS.idFromName('linqore'));
      return stub.fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};
