'use strict';
const { handler } = require('./_lib');

module.exports = handler({ method: 'GET', role: 'any' }, async (req, send, role) => {
  send(200, { role });
});
