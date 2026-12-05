'use strict';
const { q, schema, HttpError, makeToken, cookieHeader, safeEqual, handler, TTL_SEC } = require('./_lib');

const MAX_FAIL = 5;
const LOCK_MIN = 15;

module.exports = handler({ method: 'POST', role: null }, async (req, send, _role, res) => {
  const body = req.body || {};
  const username = body.username === 'admin' ? 'admin' : body.username === 'user' ? 'user' : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const want = username === 'admin' ? process.env.ADMIN_PASSWORD : process.env.USER_PASSWORD;
  if (!username || !password || password.length > 200) throw new HttpError(400, 'Isi nama pengguna dan kata sandi.');
  if (!want) throw new HttpError(500, 'Kata sandi belum diatur di server.');

  await schema();
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const key = ip + '|' + username;
  const rows = await q('SELECT n, locked_until > now() AS locked FROM auth_fail WHERE k = $1', [key]);
  if (rows[0] && rows[0].locked) throw new HttpError(429, 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.');

  if (!safeEqual(password, want)) {
    await q(
      `INSERT INTO auth_fail (k, n) VALUES ($1, 1)
       ON CONFLICT (k) DO UPDATE SET
         n = CASE WHEN auth_fail.locked_until IS NOT NULL AND auth_fail.locked_until <= now() THEN 1 ELSE auth_fail.n + 1 END,
         locked_until = CASE WHEN (CASE WHEN auth_fail.locked_until IS NOT NULL AND auth_fail.locked_until <= now() THEN 1 ELSE auth_fail.n + 1 END) >= ${MAX_FAIL}
                             THEN now() + interval '${LOCK_MIN} minutes' ELSE NULL END`,
      [key]
    );
    throw new HttpError(401, 'Nama pengguna atau kata sandi salah.');
  }
  await q('DELETE FROM auth_fail WHERE k = $1', [key]);
  res.setHeader('Set-Cookie', cookieHeader(makeToken(username), TTL_SEC));
  send(200, { role: username });
});
