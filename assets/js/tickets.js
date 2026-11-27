(function (root) {
  'use strict';
  const validToken = value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
  const validEvent = value => typeof value === 'string' && /^[a-z0-9-]{1,80}$/.test(value);
  function createToken() {
    const bytes = root.crypto.getRandomValues(new Uint8Array(32));
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function payload(event, token) {
    if (!validEvent(event) || !validToken(token)) throw new Error('Kode tamu tidak valid.');
    return `WED1|${event}|${token}`;
  }
  function parse(value, event) {
    if (typeof value !== 'string' || value.length > 200) throw new Error('QR bukan kode tamu undangan ini.');
    const parts = value.trim().split('|');
    if (parts.length !== 3 || parts[0] !== 'WED1' || parts[1] !== event || !validToken(parts[2])) throw new Error('QR bukan kode tamu undangan ini.');
    return parts[2];
  }
  function validateManifest(value, event) {
    if (!value || value.version !== 1 || value.event !== event || !Array.isArray(value.tickets) || !value.tickets.length || value.tickets.length > 500) throw new Error('Daftar tamu tidak cocok atau tidak valid.');
    const guests = new Map();
    for (const row of value.tickets) {
      if (!row || !validToken(row.token) || typeof row.name !== 'string' || !root.InvitationCore.cleanName(row.name) || guests.has(row.token)) throw new Error('Daftar tamu berisi kode duplikat atau data tidak valid.');
      guests.set(row.token, { token: row.token, name: root.InvitationCore.cleanName(row.name) });
    }
    return guests;
  }
  function render(canvas, value) {
    const qr = root.qrcode(0, 'M'); qr.addData(value, 'Byte'); qr.make();
    const count = qr.getModuleCount(), scale = 7, quiet = 4;
    canvas.width = canvas.height = (count + quiet * 2) * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#17251d';
    for (let row = 0; row < count; row++) for (let col = 0; col < count; col++) if (qr.isDark(row, col)) ctx.fillRect((col + quiet) * scale, (row + quiet) * scale, scale, scale);
  }
  const api = { validToken, createToken, payload, parse, validateManifest, render };
  root.InvitationTickets = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
