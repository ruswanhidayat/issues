'use strict';
const { q, schema, HttpError, handler, isMainInstance, stripLocked } = require('./_lib');

const MAX_ROWS = 1500;

function rows(v, name, keyField, maxKey) {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > MAX_ROWS) throw new HttpError(400, name + ' tidak valid atau terlalu banyak.');
  for (const x of v) {
    if (!x || typeof x !== 'object' || typeof x[keyField] !== 'string' || !x[keyField] || x[keyField].length > maxKey) {
      throw new HttpError(400, 'Data ' + name + ' tidak valid.');
    }
  }
  return v;
}

// POST /api/save  { clear?: ['tickets','history'], tickets?: [...], history?: [...], meta?: {...}, defaults?: {...}|null }
// Urutan: hapus dulu (admin), lalu upsert. Hanya admin yang boleh menulis (User hanya melihat).
module.exports = handler({ method: 'POST', role: 'admin' }, async (req, send, role) => {
  const b = req.body || {};
  const clear = Array.isArray(b.clear) ? b.clear.filter((x) => x === 'tickets' || x === 'history') : [];
  const tickets = rows(b.tickets, 'tiket', 'id', 64);
  const history = rows(b.history, 'riwayat', 'ts', 80);
  let meta = null;
  if (b.meta !== undefined) {
    if (!b.meta || typeof b.meta !== 'object' || Array.isArray(b.meta)) throw new HttpError(400, 'Meta tidak valid.');
    meta = isMainInstance() ? b.meta : stripLocked(b.meta);
  }
  // setelan awal (tipe tiket dan hari libur); null berarti kembali ke bawaan aplikasi
  let defaults;
  if (b.defaults !== undefined) {
    if (b.defaults !== null && (typeof b.defaults !== 'object' || Array.isArray(b.defaults))) throw new HttpError(400, 'Setelan awal tidak valid.');
    defaults = b.defaults;
  }
  if ((clear.length || meta || defaults !== undefined) && role !== 'admin') throw new HttpError(403, 'Hanya admin yang boleh mengubah master data atau menghapus data.');

  await schema();
  if (clear.includes('tickets')) await q('DELETE FROM tickets');
  if (clear.includes('history')) await q('DELETE FROM history');
  if (tickets.length) {
    await q(
      `INSERT INTO tickets (id, data, updated_at)
       SELECT x->>'id', x, now() FROM jsonb_array_elements($1::jsonb) AS x
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
      [JSON.stringify(tickets)]
    );
  }
  if (history.length) {
    await q(
      `INSERT INTO history (ts, data, created_at)
       SELECT x->>'ts', x, now() FROM jsonb_array_elements($1::jsonb) AS x
       ON CONFLICT (ts) DO NOTHING`,
      [JSON.stringify(history)]
    );
  }
  if (meta) {
    await q(
      `INSERT INTO kv (key, data, updated_at) VALUES ('meta', $1::jsonb, now())
       ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
      [JSON.stringify(meta)]
    );
  }
  if (defaults !== undefined) {
    await q(
      `INSERT INTO kv (key, data, updated_at) VALUES ('defaults', $1::jsonb, now())
       ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
      [JSON.stringify(defaults)]
    );
  }
  send(200, { ok: true });
});
