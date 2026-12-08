'use strict';
const { handler, HttpError } = require('./_lib');

const UPSTREAM = (process.env.UPSTREAM_REPO || 'ruswanhidayat/issues').trim();

// POST /api/sync  (admin): menggabungkan repo asli ke cabang main fork ini lewat GitHub "merge-upstream".
// Butuh GITHUB_TOKEN (fine-grained, hanya repo fork ini, izin Contents: Read and write) di Environment Variables Vercel.
// Token hanya dipakai di server dan tidak pernah dikirim ke browser.
module.exports = handler({ method: 'POST', role: 'admin' }, async (req, send) => {
  const token = process.env.GITHUB_TOKEN;
  const o = process.env.VERCEL_GIT_REPO_OWNER, s = process.env.VERCEL_GIT_REPO_SLUG;
  const repo = o && s ? o + '/' + s : (process.env.SYNC_REPO || '').trim();
  if (!token) throw new HttpError(400, 'GITHUB_TOKEN belum diatur di Vercel. Lihat README.');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new HttpError(400, 'Nama repo tidak diketahui. Isi SYNC_REPO (owner/repo) di Vercel.');
  if (repo.toLowerCase() === UPSTREAM.toLowerCase()) throw new HttpError(400, 'Ini repo utama, tidak ada yang perlu disinkronkan.');
  let r, j = {};
  try {
    r = await fetch('https://api.github.com/repos/' + repo + '/merge-upstream', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'ticket-ops', 'Content-Type': 'application/json' },
      body: JSON.stringify({ branch: 'main' }),
      signal: AbortSignal.timeout(20000),
    });
    try { j = await r.json(); } catch (e) { /* tanpa isi */ }
  } catch (e) {
    throw new HttpError(502, 'Tidak bisa menghubungi GitHub.');
  }
  if (r.status === 200) return send(200, { ok: true, message: String(j.message || 'Sinkron berhasil.').slice(0, 200), mergeType: j.merge_type || '' });
  const why = r.status === 409 ? 'Ada konflik dengan perubahan di fork Anda. Selesaikan lewat GitHub (Sync fork).'
    : r.status === 401 ? 'Token GitHub tidak valid atau sudah kedaluwarsa. Buat token baru lalu perbarui GITHUB_TOKEN di Vercel.'
    : r.status === 403 || r.status === 404 ? 'Token tidak punya izin ke repo ini (butuh Contents: Read and write pada ' + repo + ').'
    : r.status === 422 ? 'Repo ini bukan fork atau cabang main tidak bisa disinkronkan.'
    : 'GitHub menolak permintaan (' + r.status + ').';
  return send(r.status === 409 ? 409 : 502, { error: why });
});
