'use strict';
const { handler } = require('./_lib');

const UPSTREAM = (process.env.UPSTREAM_REPO || 'ruswanhidayat/issues').trim();

// Repo tempat aplikasi ini dideploy: dari variabel sistem Vercel, atau SYNC_REPO (owner/repo) sebagai cadangan.
function thisRepo() {
  const o = process.env.VERCEL_GIT_REPO_OWNER, s = process.env.VERCEL_GIT_REPO_SLUG;
  const r = o && s ? o + '/' + s : (process.env.SYNC_REPO || '').trim();
  return /^[\w.-]+\/[\w.-]+$/.test(r) ? r : '';
}

// GET /api/update  (admin): membaca version.json repo asli dan status kemampuan sync.
module.exports = handler({ method: 'GET', role: 'admin' }, async (req, send) => {
  const repo = thisRepo();
  const isUpstream = !!repo && repo.toLowerCase() === UPSTREAM.toLowerCase();
  const info = { repo, upstream: UPSTREAM, isUpstream, canSync: !!process.env.GITHUB_TOKEN && !!repo && !isUpstream, hasToken: !!process.env.GITHUB_TOKEN };
  try {
    const r = await fetch('https://raw.githubusercontent.com/' + UPSTREAM + '/main/version.json', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!r.ok) return send(200, Object.assign(info, { error: 'Repo asli tidak bisa dibaca (' + r.status + '). Pastikan repo asli public.' }));
    const j = await r.json();
    const v = String(j.version || '');
    if (!/^\d+(\.\d+){0,2}$/.test(v)) return send(200, Object.assign(info, { error: 'Format version.json repo asli tidak valid.' }));
    const notes = Array.isArray(j.notes) ? j.notes.slice(0, 10).map((x) => String(x).slice(0, 200)) : [];
    return send(200, Object.assign(info, { version: v, date: String(j.date || '').slice(0, 10), notes }));
  } catch (e) {
    return send(200, Object.assign(info, { error: 'Tidak bisa menghubungi GitHub.' }));
  }
});
