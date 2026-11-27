/* Fungsi bersama untuk undangan, alat admin, dan pemeriksaan Node. Tanpa dependency. */
(function (root) {
  'use strict';
  const cleanName = value => Array.from(String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/gu, ' ').trim()).slice(0, 120).join('');
  const guestName = value => cleanName(value) || 'Bapak/Ibu/Saudara/i';
  function safeUrl(value, local = false, base = 'https://invitation.invalid/') {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      const u = new URL(value, base);
      if (u.protocol === 'https:' || (local && u.origin === new URL(base).origin && ['http:', 'file:'].includes(u.protocol))) return u.href;
    } catch { /* URL tidak valid. */ }
    return '';
  }
  function makeLink(base, name) {
    const u = new URL(base);
    if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password) throw new Error('Gunakan URL lengkap berawalan https:// atau http://.');
    if (u.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(u.hostname)) throw new Error('Untuk undangan publik, gunakan HTTPS.');
    u.searchParams.set('to', cleanName(name));
    u.hash = '';
    return u.href;
  }
  function csvCell(value) {
    let s = String(value ?? '');
    if (/^[\s\uFEFF]*[=+\-@]/u.test(s) || /^[\t\r\n]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  const csv = rows => '\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n');
  const validPhone = value => /^[1-9]\d{7,14}$/.test(String(value ?? ''));
  function countdown(startAt, now = Date.now()) {
    // Offset wajib, sehingga tanggal tidak bergantung pada zona waktu perangkat.
    if (typeof startAt !== 'string' || !/T\d{2}:\d{2}.*(?:Z|[+-]\d{2}:\d{2})$/.test(startAt) || !Number.isFinite(Date.parse(startAt))) return { state: 'invalid' };
    const seconds = Math.max(0, Math.ceil((Date.parse(startAt) - now) / 1000));
    return { state: seconds ? 'upcoming' : 'arrived', days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
  }
  function eventDate(value, config) {
    if (countdown(value).state === 'invalid') return 'Tanggal akan dikonfirmasi';
    try { return new Intl.DateTimeFormat(config.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: config.timeZone }).format(new Date(value)); }
    catch { return 'Zona waktu perlu dikonfirmasi'; }
  }
  function eventTime(event, config) {
    if (countdown(event.startAt).state === 'invalid') return 'Waktu akan dikonfirmasi';
    try {
      const fmt = new Intl.DateTimeFormat(config.locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: config.timeZone });
      const end = countdown(event.endAt).state !== 'invalid' ? fmt.format(new Date(event.endAt)) : 'selesai';
      return `${fmt.format(new Date(event.startAt))} – ${end} ${config.timeZoneLabel}`;
    } catch { return 'Waktu akan dikonfirmasi'; }
  }
  function rsvpMessage({ name, attendance, count, message }, couple) {
    const lines = [`Konfirmasi pernikahan ${couple}`, `Nama: ${guestName(name)}`, `Kehadiran: ${attendance}`];
    if (attendance === 'Hadir') lines.push(`Jumlah orang: ${count}`);
    if (message.trim()) lines.push(`Pesan: ${message.trim()}`);
    return lines.join('\n');
  }
  async function copyText(value) {
    if (!root.navigator?.clipboard?.writeText) return false;
    try { await root.navigator.clipboard.writeText(value); return true; } catch { return false; }
  }
  const api = { cleanName, guestName, safeUrl, makeLink, csvCell, csv, validPhone, countdown, eventDate, eventTime, rsvpMessage, copyText };
  root.InvitationCore = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
