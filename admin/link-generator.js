(function () {
  'use strict';
  const C = window.InvitationCore;
  const T = window.InvitationTickets;
  const $ = selector => document.querySelector(selector);
  let results = [];
  const rosterKey = `wedding-roster-v1:${window.INVITATION_CONFIG.slug}`;
  let savedGuests = new Map();
  const couple = `${window.INVITATION_CONFIG.couple.groom.nickname} & ${window.INVITATION_CONFIG.couple.bride.nickname}`;
  $('#message-template').value = `Kepada Yth.\nBapak/Ibu/Saudara/i\n[NAMA TAMU]\ndi tempat\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara resepsi pernikahan kami.\n\nInformasi selengkapnya:\n[LINK UNDANGAN]\n\nMerupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nKami yang berbahagia,\n[NAMA MEMPELAI]\ndan Keluarga Kedua Mempelai`;
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) $('#base-url').value = new URL('../', location.href).href;
  try {
    const saved = JSON.parse(localStorage.getItem(rosterKey) || 'null');
    if (saved) { savedGuests = T.validateManifest(saved, window.INVITATION_CONFIG.slug); $('#guest-list').value = [...savedGuests.values()].map(row => row.name).join('\n'); if (saved.baseUrl) $('#base-url').value = saved.baseUrl; }
  } catch { $('#result-count').textContent = 'Daftar tersimpan tidak dapat dibaca. Isi kembali nama tamu.'; }
  function invalidate() {
    if (!results.length) return;
    results = []; $('#results').replaceChildren(); $('#download-csv').hidden = true; $('#stale-notice').hidden = false; $('#result-count').textContent = 'Input berubah; hasil sebelumnya dihapus.';
  }
  $('#generator-form').addEventListener('input', invalidate);
  $('#base-url').addEventListener('input', event => event.target.setCustomValidity(''));
  $('#guest-list').addEventListener('input', event => event.target.setCustomValidity(''));
  async function copy(value, status, card) {
    if (await C.copyText(value)) { status.textContent = 'Berhasil disalin.'; return; }
    status.textContent = 'Penyalinan otomatis tidak tersedia. Salin teks yang dipilih di bawah.';
    let field = card.querySelector('.manual-copy');
    if (!field) { field = document.createElement('textarea'); field.className = 'manual-copy'; field.readOnly = true; field.rows = 4; field.setAttribute('aria-label', 'Teks untuk disalin manual'); card.append(field); }
    field.value = value; field.focus(); field.select();
  }
  $('#generator-form').addEventListener('submit', event => {
    event.preventDefault();
    const names = [...new Set($('#guest-list').value.split(/\r?\n/).map(C.cleanName).filter(Boolean))];
    if (!names.length || names.length > 500) { $('#guest-list').setCustomValidity('Isi 1 sampai 500 nama berbeda, satu per baris.'); $('#guest-list').reportValidity(); return; }
    const base = $('#base-url').value.trim();
    try { C.makeLink(base, names[0]); } catch (error) { $('#base-url').setCustomValidity(error.message); $('#base-url').reportValidity(); return; }
    const template = $('#message-template').value;
    results = names.map(name => {
      const token = [...savedGuests.values()].find(row => row.name === name)?.token || T.createToken();
      const url = new URL(C.makeLink(base, name)); url.searchParams.set('ticket', token);
      const link = url.href;
      const message = template.replace(/\[NAMA TAMU\]|\[LINK UNDANGAN\]|\[NAMA MEMPELAI\]/g, key => ({ '[NAMA TAMU]': name, '[LINK UNDANGAN]': link, '[NAMA MEMPELAI]': couple }[key]));
      return { name, link, message, token };
    });
    const saved = { version: 1, event: window.INVITATION_CONFIG.slug, baseUrl: base, tickets: results.map(row => ({ name: row.name, token: row.token })) };
    try { localStorage.setItem(rosterKey, JSON.stringify(saved)); savedGuests = T.validateManifest(saved, window.INVITATION_CONFIG.slug); }
    catch { results = []; $('#result-count').textContent = 'Daftar belum tersimpan. Izinkan penyimpanan browser atau gunakan browser lain.'; return; }
    $('#results').replaceChildren();
    results.forEach(row => {
      const card = document.createElement('article'); card.className = 'result-card';
      const heading = document.createElement('h2'); heading.textContent = row.name;
      const link = document.createElement('a'); link.href = row.link; link.textContent = row.link; link.target = '_blank'; link.rel = 'noopener noreferrer';
      const actions = document.createElement('div'); actions.className = 'result-actions';
      const status = document.createElement('p'); status.className = 'copy-status'; status.setAttribute('role', 'status');
      for (const [label, value] of [['Salin Link', row.link], ['Salin Pesan WhatsApp', row.message]]) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'button'; button.textContent = label; button.addEventListener('click', () => copy(value, status, card)); actions.append(button);
      }
      card.append(heading, link, actions, status); $('#results').append(card);
    });
    $('#result-count').textContent = `${results.length} link personal siap digunakan.`;
    $('#download-csv').hidden = false; $('#stale-notice').hidden = true;
  });
  $('#download-csv').addEventListener('click', () => {
    if (!results.length) return;
    const blob = new Blob([C.csv([['Nama Tamu', 'Link Undangan', 'Pesan WhatsApp'], ...results.map(row => [row.name, row.link, row.message])])], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'tautan-undangan.csv'; document.body.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
