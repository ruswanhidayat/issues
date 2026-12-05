'use strict';
const { cookieHeader, handler } = require('./_lib');

module.exports = handler({ method: 'POST', role: null }, async (req, send, _role, res) => {
  res.setHeader('Set-Cookie', cookieHeader('', 0));
  send(200, { ok: true });
});
