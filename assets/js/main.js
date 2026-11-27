(function () {
  'use strict';
  const config = window.INVITATION_CONFIG;
  const C = window.InvitationCore;
  const content = window.InvitationContent;
  if (!config || !C || !content) return; // HTML tetap terbaca jika konfigurasi tidak termuat.
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const asset = value => C.safeUrl(value, true, document.baseURI);
  const values = content.bindings(config);
  const guest = C.guestName(new URLSearchParams(location.search).get('to'));
  const ticket = new URLSearchParams(location.search).get('ticket');
  all('[data-bind]').forEach(el => { el.textContent = values[el.dataset.bind] ?? ''; });
  all('[data-guest]').forEach(el => { el.textContent = guest; });
  $('#guest-name').value = guest === 'Bapak/Ibu/Saudara/i' ? '' : guest;
  if (window.InvitationTickets?.validToken(ticket)) {
    try {
      window.InvitationTickets.render($('#guest-qr'), window.InvitationTickets.payload(config.slug, ticket));
      $('#guest-pass').hidden = false;
      $('#guest-pass-unavailable').hidden = true;
      $('#download-qr').addEventListener('click', () => {
        const link = document.createElement('a'); link.href = $('#guest-qr').toDataURL('image/png'); link.download = 'qr-undangan.png'; link.click();
      });
    } catch { /* Nama dan isi undangan tetap terbaca jika pustaka QR gagal dimuat. */ }
  }
  all('[data-demo]').forEach(el => { el.hidden = !config.isDemo; });
  document.title = `${values.coupleName} — Undangan Pernikahan`;
  $('meta[property="og:title"]').content = `Undangan Pernikahan ${values.coupleName}`;
  $('meta[name="description"]').content = `Undangan pernikahan ${values.coupleName}. ${values.mainDate}.${config.isDemo ? ' Data contoh.' : ''}`;
  $('meta[property="og:description"]').content = $('meta[name="description"]').content;
  if (!config.isDemo) $('meta[name="robots"]').content = 'index, follow';
  Object.entries(config.theme || {}).forEach(([key, value]) => {
    if (['ivory', 'sage', 'gold'].includes(key) && CSS.supports('color', value)) document.documentElement.style.setProperty(`--${key}`, value);
  });
  function guardImage(img) {
    const fallback = () => {
      if (img.dataset.fallback) return;
      img.dataset.fallback = 'true';
      img.src = 'assets/images/placeholder.svg';
      img.alt = 'Foto belum tersedia';
    };
    img.addEventListener('error', fallback);
    if (img.complete && !img.naturalWidth && img.getAttribute('src')) fallback();
  }
  all('img').forEach(guardImage);
  all('[data-photo]').forEach(img => { img.src = asset(config.photos[img.dataset.photo]) || 'assets/images/placeholder.svg'; });
  ['groom', 'bride'].forEach(role => {
    const person = config.couple[role];
    const portrait = $(`[data-portrait="${role}"]`);
    const src = asset(person.photo);
    if (src) { portrait.hidden = false; portrait.querySelector('img').src = src; }
    if (!person.parents) { portrait.parentElement.querySelector('.parent-label').hidden = true; }
    const social = $(`[data-social="${role}"]`);
    const url = C.safeUrl(person.instagram);
    if (url) { social.href = url; social.hidden = false; }
  });
  if (C.safeUrl(config.branding.url)) {
    $('#branding-link').href = C.safeUrl(config.branding.url);
    $('#branding-link').textContent = config.branding.label;
    $('#branding-link').hidden = false;
    $('[data-bind="branding"]').hidden = true;
  }
  $('#music-credit').innerHTML = content.musicCredit(config);
  $('#music-credit').hidden = !$('#music-credit').textContent;
  $('#event-list').innerHTML = content.events(config); // Isi konfigurasi di-escape oleh content.events.
  $('#location-list').innerHTML = content.locations(config);
  $('#lokasi').hidden = !$('#location-list').children.length;
  if (!config.events.some(e => e.enabled)) $('.events-section').hidden = true;

  const countdownEvent = config.events.find(e => e.enabled && e.id === config.countdownEventId);
  let timer;
  function tick() {
    const value = C.countdown(countdownEvent?.startAt);
    if (value.state !== 'upcoming') {
      $('#countdown').hidden = true;
      $('#countdown-status').textContent = value.state === 'arrived' ? 'Waktu acara telah tiba' : 'Jadwal acara akan dikonfirmasi.';
      clearInterval(timer);
      return false;
    }
    all('[data-count]').forEach(el => { el.textContent = String(value[el.dataset.count]).padStart(2, '0'); });
    return true;
  }
  if (tick()) timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  const dialog = $('#lightbox');
  let lightboxTrigger;
  $('#gallery-grid').replaceChildren();
  (config.gallery || []).forEach(photo => {
    const src = asset(photo.src);
    if (!src) return;
    const a = document.createElement('a');
    a.className = 'gallery-item'; a.href = src;
    const img = document.createElement('img');
    img.src = src; img.alt = photo.alt || 'Kenangan kedua mempelai'; img.width = 933; img.height = 1400; img.loading = 'lazy';
    guardImage(img);
    const caption = document.createElement('span'); caption.textContent = photo.caption || 'Lihat foto';
    const arrow = document.createElement('b'); arrow.textContent = '↗'; arrow.setAttribute('aria-hidden', 'true'); caption.append(arrow);
    a.append(img, caption);
    a.addEventListener('click', event => {
      if (typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      lightboxTrigger = a;
      $('#lightbox-image').src = img.src; $('#lightbox-image').alt = img.alt;
      $('#lightbox-caption').textContent = photo.caption || '';
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    });
    $('#gallery-grid').append(a);
  });
  if (!$('#gallery-grid').children.length) $('.gallery-section').hidden = true;
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; lightboxTrigger?.focus({ preventScroll: true }); });

  const rsvpEnabled = config.rsvp.enabled && C.validPhone(config.rsvp.whatsappNumber);
  $('#rsvp-form').hidden = !rsvpEnabled;
  $('#rsvp-unavailable').hidden = rsvpEnabled;
  $('#attendance').addEventListener('change', () => {
    const isAttending = $('#attendance').value === 'Hadir';
    $('#count-field').hidden = !isAttending; $('#guest-count').disabled = !isAttending;
  });
  $('#rsvp-form').addEventListener('submit', e => {
    e.preventDefault();
    if (!rsvpEnabled || !e.target.reportValidity()) return;
    const form = new FormData(e.target);
    const name = C.cleanName(form.get('name'));
    if (!name) { $('#guest-name').setCustomValidity('Isi nama tamu terlebih dahulu.'); $('#guest-name').reportValidity(); return; }
    const text = C.rsvpMessage({ name, attendance: form.get('attendance'), count: form.get('count'), message: String(form.get('message') || '').slice(0, 1000) }, values.coupleName);
    const url = new URL(`https://wa.me/${config.rsvp.whatsappNumber}`); url.searchParams.set('text', text);
    const link = $('#rsvp-link'); link.href = url.href; link.hidden = false;
    window.open(url.href, '_blank', 'noopener,noreferrer');
    $('#rsvp-status').textContent = 'Lanjutkan di WhatsApp dan tekan Kirim. Jika jendela tidak terbuka, gunakan tautan di bawah.';
  });
  $('#guest-name').addEventListener('input', e => e.target.setCustomValidity(''));

  if (config.gifts.enabled) {
    (config.gifts.accounts || []).filter(a => a.bank && a.holder && a.number).forEach(account => {
      const card = document.createElement('article'); card.className = 'gift-card';
      const bank = document.createElement('h3'); bank.textContent = account.bank;
      const number = document.createElement('p'); number.className = 'account-number'; number.textContent = account.number;
      const holder = document.createElement('p'); holder.textContent = `a.n. ${account.holder}`;
      const button = document.createElement('button'); button.type = 'button'; button.className = 'button'; button.textContent = 'Salin Nomor';
      const feedback = document.createElement('p'); feedback.className = 'copy-feedback'; feedback.setAttribute('role', 'status');
      button.addEventListener('click', async () => {
        const ok = await C.copyText(String(account.number));
        feedback.textContent = ok ? 'Nomor berhasil disalin.' : `Salin manual nomor berikut: ${account.number}`;
        if (!ok) { const range = document.createRange(); range.selectNodeContents(number); const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range); }
      });
      card.append(bank, number, holder, button, feedback); $('#gift-list').append(card);
    });
    $('#hadiah').hidden = !$('#gift-list').children.length;
  }

  let audio;
  const music = $('#music-toggle');
  const musicSrc = config.music.enabled && asset(config.music.src);
  function updateMusic() { music.setAttribute('aria-pressed', String(!audio.paused)); music.setAttribute('aria-label', audio.paused ? 'Putar musik' : 'Jeda musik'); }
  async function playMusic() {
    try { await audio.play(); $('#music-status').textContent = ''; }
    catch { $('#music-status').textContent = 'Musik belum dapat diputar. Ketuk tombol musik untuk mencoba lagi.'; }
    updateMusic();
  }
  if (musicSrc) {
    audio = new Audio(); audio.preload = 'none'; audio.loop = true;
    audio.id = 'background-music';
    audio.hidden = true;
    document.body.append(audio);
    audio.volume = Number.isFinite(config.music.volume) ? Math.min(1, Math.max(0, config.music.volume)) : 0.45;
    // Sumber diisi setelah Buka Undangan diklik agar audio belum diunduh di sampul.
    audio.addEventListener('error', () => { music.hidden = true; $('#music-status').textContent = 'Musik tidak tersedia.'; });
    audio.addEventListener('play', updateMusic); audio.addEventListener('pause', updateMusic);
    music.addEventListener('click', () => { if (audio.paused) playMusic(); else audio.pause(); });
  }
  function openInvitation(event) {
    event?.preventDefault();
    if (document.body.classList.contains('is-open')) return;
    document.body.classList.add('is-open');
    $('#isi-undangan').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (musicSrc) { music.hidden = false; audio.src = musicSrc; playMusic(); }
  }
  $('#open-invitation').addEventListener('click', openInvitation);
  $('.skip-link').addEventListener('click', openInvitation);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) all('.bottom-nav a').forEach(a => { const active = a.hash === `#${entry.target.id}`; a.classList.toggle('active', active); if (active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    }), { rootMargin: '-10% 0px -65% 0px' });
    all('main section[id]').forEach(section => observer.observe(section));
  }
  // Baru sembunyikan isi setelah konfigurasi dan interaksi siap.
  document.body.classList.add('js-ready');
})();
