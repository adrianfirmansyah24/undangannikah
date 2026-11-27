const assert = require('node:assert/strict');
const C = require('../assets/js/core.js');
const T = require('../assets/js/tickets.js');
const qrcode = require('../assets/vendor/qrcode.js');
const jsQR = require('../assets/vendor/jsQR.js');
const tokens = Array.from({ length: 100 }, () => T.createToken());
assert.equal(new Set(tokens).size, 100);
for (const token of tokens) assert.ok(T.validToken(token));
const value = T.payload('alfian-novia', tokens[0]);
assert.equal(T.parse(value, 'alfian-novia'), tokens[0]);
for (const invalid of [value.replace('alfian-novia', 'other-event'), '<script>', 'https://example.com', 'WED1|alfian-novia|short']) assert.throws(() => T.parse(invalid, 'alfian-novia'));
const manifest = { version: 1, event: 'alfian-novia', tickets: [{ token: tokens[0], name: '  Ibu   Siti & Keluarga ' }] };
assert.equal(T.validateManifest(manifest, 'alfian-novia').get(tokens[0]).name, 'Ibu Siti & Keluarga');
assert.throws(() => T.validateManifest(manifest, 'other-event'));
assert.throws(() => T.validateManifest({ ...manifest, tickets: [manifest.tickets[0], manifest.tickets[0]] }, 'alfian-novia'));
const qr = qrcode(0, 'M'); qr.addData(value, 'Byte'); qr.make();
const n = qr.getModuleCount(), cell = 7, quiet = 4, width = (n + quiet * 2) * cell;
const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) if (qr.isDark(row, col)) {
  for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
    const i = (((row + quiet) * cell + y) * width + (col + quiet) * cell + x) * 4;
    pixels[i] = 23; pixels[i + 1] = 37; pixels[i + 2] = 29;
  }
}
assert.equal(jsQR(pixels, width, width).data, value);
console.log('Lulus QR: token unik, validasi acara/manifest, tolak duplikat, dan QR dibuat lalu dibaca kembali.');
