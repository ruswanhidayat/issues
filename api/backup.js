'use strict';
const crypto = require('crypto');
const { q, schema, readToken, safeEqual } = require('./_lib');

// Cadangan otomatis harian ke Vercel Blob (store private).
//   GET  (Vercel Cron, header Authorization: Bearer CRON_SECRET) -> buat cadangan
//   GET  (admin)                -> status dan daftar cadangan
//   GET  ?file=<pathname> (admin) -> unduh satu cadangan
//   POST (admin)                -> buat cadangan sekarang
// Urutan: simpan file baru, baca ulang dan cocokkan isinya, baru hapus cadangan lama (sisakan BACKUP_KEEP, bawaan 7).
// Kalau langkah mana pun gagal, cadangan lama tidak disentuh.

const PREFIX = 'backup/';
const NAME_RE = /^backup\/cadangan-ticket-ops-\d{8}-\d{6}-t\d+\.json$/;

function keep() {
  const n = parseInt(process.env.BACKUP_KEEP || '7', 10);
  return n >= 1 && n <= 60 ? n : 7;
}
const blobReady = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
let _blob;
const blob = () => _blob || (_blob = require('@vercel/blob'));

// Waktu WIB untuk nama file: YYYYMMDD-HHMMSS
function stamp(d) {
  const w = new Date(d.getTime() + 7 * 3600e3).toISOString();
  return w.slice(0, 10).replace(/-/g, '') + '-' + w.slice(11, 19).replace(/:/g, '');
}

async function streamText(stream) {
  const chunks = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks).toString('utf8');
}
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

async function setStatus(st) {
  await q(
    `INSERT INTO kv (key, data, updated_at) VALUES ('backup', $1::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
    [JSON.stringify(st)]
  );
}
async function getStatus() {
  const r = await q("SELECT data FROM kv WHERE key = 'backup'");
  return r[0] ? r[0].data : null;
}

async function runBackup(by) {
  const at = new Date();
  try {
    if (!blobReady()) throw new Error('Blob store belum terhubung ke project Vercel ini.');
    await schema();
    const tickets = (await q('SELECT data FROM tickets ORDER BY id')).map((r) => r.data).filter((t) => t && !t.del);
    const history = (await q('SELECT data FROM history ORDER BY ts DESC')).map((r) => r.data);
    const m = await q("SELECT data FROM kv WHERE key = 'meta'");
    const meta = m[0] ? m[0].data : {};
    const text = JSON.stringify({ v: 1, at: at.toISOString(), auto: true, meta, tickets, history });
    const pathname = PREFIX + 'cadangan-ticket-ops-' + stamp(at) + '-t' + tickets.length + '.json';
    const { put, get, list, del } = blob();

    // 1. simpan
    await put(pathname, text, { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true });
    // 2. baca ulang dan cocokkan
    const g = await get(pathname, { access: 'private', useCache: false });
    if (!g || g.statusCode !== 200 || !g.stream) throw new Error('Cadangan baru tidak bisa dibaca ulang.');
    const back = await streamText(g.stream);
    if (sha(back) !== sha(text)) throw new Error('Isi cadangan baru tidak cocok saat diperiksa.');
    // 3. baru hapus cadangan lama di luar jumlah yang disimpan
    const all = [];
    let cursor;
    do {
      const r = await list({ prefix: PREFIX, cursor, limit: 1000 });
      all.push(...r.blobs);
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
    const old = all.filter((b) => b.pathname !== pathname).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    const drop = old.slice(keep() - 1).map((b) => b.url);
    if (drop.length) await del(drop);

    const st = { ok: true, at: at.toISOString(), by, file: pathname, tickets: tickets.length, history: history.length, size: Buffer.byteLength(text), removed: drop.length };
    await setStatus(st);
    return st;
  } catch (e) {
    console.error('backup gagal', e);
    const prev = await getStatus().catch(() => null);
    const st = { ok: false, at: at.toISOString(), by, error: String((e && e.message) || e).slice(0, 300), lastOk: prev && prev.ok ? prev : prev && prev.lastOk ? prev.lastOk : null };
    await setStatus(st).catch(() => {});
    return st;
  }
}

async function listBackups() {
  if (!blobReady()) return [];
  const all = [];
  let cursor;
  do {
    const r = await blob().list({ prefix: PREFIX, cursor, limit: 1000 });
    all.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return all
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
    .map((b) => {
      const m = /-t(\d+)\.json$/.exec(b.pathname);
      return { file: b.pathname, at: new Date(b.uploadedAt).toISOString(), size: b.size, tickets: m ? +m[1] : null };
    });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const send = (status, obj) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); };
  try {
    // Vercel Cron
    const auth = String(req.headers.authorization || '');
    const cron = process.env.CRON_SECRET;
    if (req.method === 'GET' && auth.startsWith('Bearer ')) {
      if (!cron || !safeEqual(auth.slice(7), cron)) return send(401, { error: 'Tidak diizinkan.' });
      const st = await runBackup('cron');
      return send(st.ok ? 200 : 500, st);
    }

    let role;
    try { role = readToken(req); } catch (e) { role = null; }
    if (!role) return send(401, { error: 'Belum masuk.' });
    if (role !== 'admin') return send(403, { error: 'Hanya admin.' });

    if (req.method === 'POST') {
      if (req.headers['x-requested-with'] !== 'ticketops') return send(403, { error: 'Permintaan ditolak.' });
      const st = await runBackup('manual');
      return send(st.ok ? 200 : 500, st);
    }
    if (req.method !== 'GET') return send(405, { error: 'Metode tidak diizinkan.' });

    const file = String((req.query && req.query.file) || '');
    if (file) {
      if (!NAME_RE.test(file)) return send(400, { error: 'Nama file tidak valid.' });
      if (!blobReady()) return send(400, { error: 'Blob store belum terhubung.' });
      const g = await blob().get(file, { access: 'private', useCache: false });
      if (!g || g.statusCode !== 200 || !g.stream) return send(404, { error: 'Cadangan tidak ditemukan.' });
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="' + file.slice(PREFIX.length) + '"');
      for await (const c of g.stream) res.write(Buffer.from(c));
      return res.end();
    }

    await schema();
    const [status, items] = await Promise.all([getStatus(), listBackups()]);
    return send(200, { blob: blobReady(), cron: !!cron, keep: keep(), status, items });
  } catch (e) {
    console.error(e);
    return send(500, { error: 'Terjadi kesalahan di server.' });
  }
};
