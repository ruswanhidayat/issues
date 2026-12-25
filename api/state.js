'use strict';
const { q, schema, handler, isMainInstance, stripLocked } = require('./_lib');

// GET /api/state            -> seluruh data
// GET /api/state?since=ISO  -> hanya yang berubah sejak waktu itu (klien memberi jeda aman)
module.exports = handler({ method: 'GET', role: 'any' }, async (req, send) => {
  await schema();
  const raw = String((req.query && req.query.since) || '');
  const since = /^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(raw) ? raw : null;
  const at = (await q('SELECT now() AS at'))[0].at;

  let tickets, history, meta, defs;
  if (since) {
    tickets = await q('SELECT data FROM tickets WHERE updated_at > $1::timestamptz', [since]);
    history = await q('SELECT data FROM history WHERE created_at > $1::timestamptz', [since]);
    meta = await q("SELECT data FROM kv WHERE key = 'meta' AND updated_at > $1::timestamptz", [since]);
    defs = await q("SELECT data FROM kv WHERE key = 'defaults' AND updated_at > $1::timestamptz", [since]);
  } else {
    tickets = await q('SELECT data FROM tickets');
    history = await q('SELECT data FROM history');
    meta = await q("SELECT data FROM kv WHERE key = 'meta'");
    defs = await q("SELECT data FROM kv WHERE key = 'defaults'");
  }
  const main = isMainInstance();
  send(200, {
    main,
    at: new Date(at).toISOString(),
    full: !since,
    tickets: tickets.map((r) => r.data),
    history: history.map((r) => r.data),
    meta: meta[0] ? (main ? meta[0].data : stripLocked(meta[0].data)) : null,
    // setelan awal: selalu ada di muatan penuh (null = bawaan aplikasi), di muatan ?since hanya kalau berubah
    defaults: defs[0] ? defs[0].data : (since ? undefined : null),
  });
});
