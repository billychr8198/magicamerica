/* The reminder server of The Magic of America.
   One Durable Object keeps the devices and the reminders that are still to come, and wakes itself up when the next one is due. */
import { DurableObject } from 'cloudflare:workers';

const enc = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const EC = { name: 'ECDH', namedCurve: 'P-256' }, ES = { name: 'ECDSA', namedCurve: 'P-256' };

/* Encrypt a message for one device (RFC 8291, aes128gcm) */
export async function seal(text, p256dh, auth) {
  const theirs = un64(p256dh), salt = crypto.getRandomValues(new Uint8Array(16)), me = await crypto.subtle.generateKey(EC, true, ['deriveBits']);
  const mine = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey)), peer = await crypto.subtle.importKey('raw', theirs, EC, false, []);
  const shared = await crypto.subtle.deriveBits({ name: 'ECDH', public: peer }, me.privateKey, 256);
  const hkdf = async (key, s, info, n) => crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: s, info }, await crypto.subtle.importKey('raw', key, 'HKDF', false, ['deriveBits']), n * 8);
  const ikm = await hkdf(shared, un64(auth), join(enc.encode('WebPush: info\0'), theirs, mine), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(ikm, salt, enc.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const nonce = await hkdf(ikm, salt, enc.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(enc.encode(text), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, mine.length]), mine, body);
}

/* The push services of Apple, Google, Mozilla and Microsoft. Nothing is ever sent anywhere else. */
const PUSH = /^https:\/\/([\w-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const DAY = 864e5;

export class Bell extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
      CREATE TABLE IF NOT EXISTS rings(ring TEXT PRIMARY KEY, ver INTEGER, seen INTEGER);
      CREATE TABLE IF NOT EXISTS subs(ep TEXT PRIMARY KEY, ring TEXT, p TEXT, a TEXT, seen INTEGER);
      CREATE TABLE IF NOT EXISTS items(n INTEGER PRIMARY KEY AUTOINCREMENT, ring TEXT, ep TEXT, tries INTEGER, at INTEGER, title TEXT, body TEXT, tag TEXT, url TEXT, badge INTEGER);
      CREATE INDEX IF NOT EXISTS due ON items(at);`);
  }
  all(q, ...a) { return this.sql.exec(q, ...a).toArray(); }

  async keys() {
    if (this.k) return this.k;
    let v = this.all('SELECT v FROM kv WHERE k=?', 'vapid')[0]?.v;
    if (!v) {
      const k = await crypto.subtle.generateKey(ES, true, ['sign']);
      v = JSON.stringify({ pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)), jwk: await crypto.subtle.exportKey('jwk', k.privateKey) });
      this.sql.exec('INSERT OR IGNORE INTO kv VALUES(?,?)', 'vapid', v); v = this.all('SELECT v FROM kv WHERE k=?', 'vapid')[0].v;
    }
    const o = JSON.parse(v); return this.k = { pub: o.pub, key: await crypto.subtle.importKey('jwk', o.jwk, ES, false, ['sign']) };
  }
  async publicKey() { return (await this.keys()).pub; }

  /* The website sends the whole list each time. A list that is older than the stored one, from a device that was offline, is refused. */
  async put(ring, b) {
    const now = Date.now(), old = this.all('SELECT ver FROM rings WHERE ring=?', ring)[0];
    if (!old && this.all('SELECT COUNT(*) c FROM rings')[0].c >= 60) return { error: 'full' };
    if (b.sub) {
      const { endpoint: ep, p256dh, auth } = b.sub;
      if (this.all('SELECT COUNT(*) c FROM subs WHERE ring=? AND ep<>?', ring, ep)[0].c >= 12) return { error: 'devices' };
      this.sql.exec('INSERT OR REPLACE INTO subs VALUES(?,?,?,?,?)', ep, ring, p256dh, auth, now);
    }
    let stale = false;
    if (b.items) {
      stale = !!old && b.ver < old.ver;
      if (!stale) {
        this.sql.exec("DELETE FROM items WHERE ring=? AND ep=''", ring);
        for (const i of b.items) this.sql.exec("INSERT INTO items(ring,ep,tries,at,title,body,tag,url,badge) VALUES(?,'',0,?,?,?,?,?,?)", ring, i.at, i.title, i.body, i.tag, i.url, i.badge);
      }
    }
    this.sql.exec('INSERT OR REPLACE INTO rings VALUES(?,?,?)', ring, b.items && !stale ? b.ver : old?.ver ?? 0, now);
    await this.wake(); return { ...this.status(ring), stale };
  }
  status(ring) { return { devices: this.all('SELECT COUNT(*) c FROM subs WHERE ring=?', ring)[0].c, waiting: this.all("SELECT COUNT(*) c FROM items WHERE ring=? AND ep=''", ring)[0].c, next: this.all("SELECT MIN(at) t FROM items WHERE ring=? AND ep=''", ring)[0].t }; }
  async drop(ring, ep) { this.sql.exec('DELETE FROM subs WHERE ep=? AND ring=?', ep, ring); this.sql.exec('DELETE FROM items WHERE ep=? AND ring=?', ep, ring); return this.status(ring); }
  async test(ring, ep, url) {
    if (!this.all('SELECT 1 FROM subs WHERE ep=? AND ring=?', ep, ring).length) return { error: 'device' };
    this.sql.exec("DELETE FROM items WHERE ring=? AND ep=? AND tag='test'", ring, ep);
    this.sql.exec("INSERT INTO items(ring,ep,tries,at,title,body,tag,url,badge) VALUES(?,?,0,?,?,?,'test',?,-1)", ring, ep, Date.now() + 10000, 'Notifications work', 'Your reminders will look like this.', url);
    await this.wake(); return { ok: true };
  }
  async wake() { const t = this.all('SELECT MIN(at) t FROM items')[0].t; if (t == null) await this.ctx.storage.deleteAlarm(); else await this.ctx.storage.setAlarm(Math.max(Date.now(), t)); }

  async alarm() {
    const now = Date.now(); let left = 40;                       // the free plan allows 50 requests each time
    for (const i of this.all('SELECT * FROM items WHERE at<=? ORDER BY at LIMIT 40', now + 1500)) {
      const to = i.ep ? this.all('SELECT * FROM subs WHERE ep=?', i.ep) : this.all('SELECT * FROM subs WHERE ring=?', i.ring);
      if (to.length > left) break;
      this.sql.exec('DELETE FROM items WHERE n=?', i.n);
      if (now - i.at > DAY / 2) continue;                        // much too late to be useful
      left -= to.length;
      await Promise.all(to.map(async s => {
        const r = await this.send(s, i).catch(() => 0);
        if (r === 404 || r === 410) this.sql.exec('DELETE FROM subs WHERE ep=?', s.ep);
        else if ((r === 0 || r === 429 || r >= 500) && i.tries < 4)
          this.sql.exec('INSERT INTO items(ring,ep,tries,at,title,body,tag,url,badge) VALUES(?,?,?,?,?,?,?,?,?)', i.ring, s.ep, i.tries + 1, now + 60000 * 3 ** i.tries, i.title, i.body, i.tag, i.url, i.badge);
      }));
    }
    /* lists that nobody opened for a year */
    for (const q of this.all('SELECT ring FROM rings WHERE seen<?', now - 400 * DAY)) for (const t of ['items', 'subs', 'rings']) this.sql.exec(`DELETE FROM ${t} WHERE ring=?`, q.ring);
    await this.wake();
  }

  async send(s, i) {
    const { pub, key } = await this.keys(), part = o => b64(enc.encode(JSON.stringify(o)));
    const head = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud: new URL(s.ep).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: this.env.SITE });
    const jwt = head + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head)));
    /* Safari shows this form by itself; other browsers hand it to sw.js */
    const msg = { web_push: 8030, notification: { title: i.title, body: i.body, navigate: i.url, tag: i.tag, lang: 'en-US', silent: false, ...(i.badge >= 0 ? { app_badge: String(i.badge) } : {}) } };
    const r = await fetch(s.ep, { method: 'POST', body: await seal(JSON.stringify(msg), s.p, s.a), headers: { Authorization: `vapid t=${jwt}, k=${pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '43200', Urgency: 'high' } });
    if (!r.ok) console.log('push', new URL(s.ep).host, r.status, (await r.text()).slice(0, 200)); else await r.body?.cancel();
    return r.status;
  }
}

const str = (v, n) => String(v ?? '').slice(0, n);
export default {
  async fetch(req, env) {
    const u = new URL(req.url), from = req.headers.get('Origin') || '', local = env.LOCAL === '1';
    const good = from === env.SITE || (local && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(from));
    const cors = { 'Access-Control-Allow-Origin': good ? from : env.SITE, 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE', 'Access-Control-Allow-Headers': 'content-type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const say = (o, status = 200) => Response.json(o, { status, headers: { ...cors, 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const bell = env.BELL.get(env.BELL.idFromName('bell'));
    if (u.pathname === '/' && req.method === 'GET') return new Response(page(u.origin), { headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store' } });
    if (!good) return say({ error: 'site' }, 403);
    if (u.pathname === '/key' && req.method === 'GET') return say({ app: 'magic-reminders', key: await bell.publicKey() });
    const m = u.pathname.match(/^\/ring\/([\w-]{20,64})(\/test)?$/);
    if (!m) return say({ error: 'path' }, 404);
    const ring = m[1], okPush = e => typeof e === 'string' && e.length < 1000 && (PUSH.test(e) || (local && /^http:\/\/127\.0\.0\.1:\d+\//.test(e)));
    const okUrl = v => typeof v === 'string' && v.length < 300 && (v.startsWith(env.SITE + '/') || (local && v.startsWith(from + '/')));
    if (req.method === 'GET' && !m[2]) return say(await bell.status(ring));
    let b; try { const t = await req.text(); if (t.length > 300000) return say({ error: 'size' }, 413); b = JSON.parse(t); } catch { return say({ error: 'json' }, 400); }
    if (m[2]) return req.method === 'POST' && okPush(b.ep) && okUrl(b.url) ? say(await bell.test(ring, b.ep, b.url)) : say({ error: 'test' }, 400);
    if (req.method === 'DELETE') return say(await bell.drop(ring, str(b.ep, 1000)));
    if (req.method !== 'PUT') return say({ error: 'method' }, 405);
    const o = { ver: Number.isSafeInteger(b.ver) ? b.ver : 0 };
    if (b.sub) { const s = b.sub; if (!okPush(s.endpoint) || !/^[\w-]{80,100}={0,2}$/.test(s.p256dh || '') || !/^[\w-]{20,30}={0,2}$/.test(s.auth || '')) return say({ error: 'sub' }, 400); o.sub = { endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth }; }
    if (Array.isArray(b.items)) { o.items = b.items.slice(0, 250).filter(i => i && Number.isFinite(i.at) && okUrl(i.url)).map(i => ({ at: Math.round(i.at), title: str(i.title, 160), body: str(i.body, 300), tag: str(i.tag, 60), url: i.url, badge: Math.max(0, Math.min(99, i.badge | 0)) })); }
    const r = await bell.put(ring, o); return say(r, r.error ? 429 : 200);
  }
};

const page = a => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reminder server</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0A3161;font:18px/1.55 system-ui,sans-serif;color:#0B1B33}main{background:#FFFDF8;border-radius:16px;padding:34px 38px;width:min(560px,calc(100vw - 32px));box-sizing:border-box}h1{margin:0 0 8px;font-size:1.6rem;color:#0A3161}code{display:block;background:#E4EDF7;border-radius:10px;padding:14px 16px;overflow-wrap:anywhere;font-size:1rem}button{margin-top:14px;border:0;border-radius:10px;background:#B31942;color:#fff;font:700 1rem system-ui,sans-serif;padding:12px 20px;cursor:pointer}</style>
<main><h1>Your reminder server works</h1><p>Copy this address. In The Magic of America, open the bell on the Today page, paste it and press Connect.</p><code id="a">${a}</code><button onclick="navigator.clipboard.writeText('${a}').then(()=>this.textContent='Copied')">Copy the address</button></main></html>`;
