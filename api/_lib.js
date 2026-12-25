'use strict';
const crypto = require('crypto');
const { neon } = require('@neondatabase/serverless');

let _sql;
function db() {
  if (!process.env.DATABASE_URL) throw new HttpError(500, 'DATABASE_URL belum diatur.');
  if (!_sql) _sql = neon(process.env.DATABASE_URL);
  return _sql;
}
// Mendukung neon() versi baru (sql.query) maupun lama (sql(text, params)).
function q(text, params) {
  const s = db();
  return typeof s.query === 'function' ? s.query(text, params || []) : s(text, params || []);
}

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

let ready = null;
function schema() {
  if (!ready) {
    ready = (async () => {
      await q('CREATE TABLE IF NOT EXISTS tickets (id text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())');
      await q('CREATE INDEX IF NOT EXISTS tickets_updated_idx ON tickets (updated_at)');
      await q('CREATE TABLE IF NOT EXISTS history (ts text PRIMARY KEY, data jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now())');
      await q('CREATE INDEX IF NOT EXISTS history_created_idx ON history (created_at)');
      await q('CREATE TABLE IF NOT EXISTS kv (key text PRIMARY KEY, data jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())');
      await q('CREATE TABLE IF NOT EXISTS auth_fail (k text PRIMARY KEY, n int NOT NULL DEFAULT 0, locked_until timestamptz)');
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

/* ---------- sesi: cookie bertanda tangan, tanpa state di server ---------- */
const COOKIE = 'tops';
const TTL_SEC = 12 * 60 * 60;
function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 24) throw new HttpError(500, 'SESSION_SECRET belum diatur (minimal 24 karakter).');
  return s;
}
const b64 = (s) => Buffer.from(s).toString('base64url');
function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}
function makeToken(role) {
  const p = b64(role + '.' + (Math.floor(Date.now() / 1000) + TTL_SEC));
  return p + '.' + sign(p);
}
function readToken(req) {
  const raw = (req.headers.cookie || '').split(';').map((x) => x.trim()).find((x) => x.startsWith(COOKIE + '='));
  if (!raw) return null;
  const tok = raw.slice(COOKIE.length + 1);
  const [p, sig] = tok.split('.');
  if (!p || !sig) return null;
  const want = sign(p);
  const a = Buffer.from(sig), b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const [role, exp] = Buffer.from(p, 'base64url').toString().split('.');
  if (!(role === 'admin' || role === 'user') || !(+exp > Date.now() / 1000)) return null;
  return role;
}
function cookieHeader(value, maxAge) {
  const secure = process.env.NODE_ENV === 'development' ? '' : '; Secure';
  return COOKIE + '=' + value + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + maxAge + secure;
}
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/* ---------- pembungkus handler ---------- */
// opts: { method: 'GET'|'POST', role: 'any'|'admin'|null (null = publik) }
function handler(opts, fn) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const send = (status, obj) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); };
    try {
      if (req.method !== opts.method) return send(405, { error: 'Method not allowed.' });
      if (opts.method === 'POST' && req.headers['x-requested-with'] !== 'ticketops') return send(403, { error: 'Request rejected.' });
      let role = null;
      if (opts.role !== null) {
        role = readToken(req);
        if (!role) return send(401, { error: 'Belum masuk.' });
        if (opts.role === 'admin' && role !== 'admin') return send(403, { error: 'Hanya admin.' });
      }
      await fn(req, send, role, res);
    } catch (e) {
      if (e instanceof HttpError) return send(e.status, { error: e.message });
      console.error(e);
      return send(500, { error: 'Something went wrong on the server.' });
    }
  };
}

/* ---------- instance utama vs fork ---------- */
// Repo utama ditulis tetap di kode (bukan dari UPSTREAM_REPO) supaya fork tidak bisa mengaku sebagai repo utama lewat env.
// Repo deploy dibaca dari variabel sistem Vercel. Kalau tidak terbaca, dianggap fork (terkunci).
const MAIN_REPO = 'ruswanhidayat/issues';
function isMainInstance() {
  const o = process.env.VERCEL_GIT_REPO_OWNER, s = process.env.VERCEL_GIT_REPO_SLUG;
  return !!(o && s) && (o + '/' + s).toLowerCase() === MAIN_REPO;
}
// Pilihan yang dikunci: di fork tidak pernah disimpan, selalu ikut nilai bawaan di kode (berubah lewat Sync fork).
const LOCKED_KPI_KEYS = ['qBy'];
function stripLocked(meta) {
  if (!meta || !meta.kpi || typeof meta.kpi !== 'object') return meta;
  for (const y of Object.keys(meta.kpi)) { const c = meta.kpi[y]; if (c && typeof c === 'object') for (const k of LOCKED_KPI_KEYS) delete c[k]; }
  return meta;
}

module.exports = { isMainInstance, stripLocked, q, schema, HttpError, makeToken, readToken, cookieHeader, safeEqual, handler, TTL_SEC };
