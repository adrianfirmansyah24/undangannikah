(function () {
  'use strict';
  const C = window.InvitationCore, T = window.InvitationTickets, config = window.INVITATION_CONFIG;
  const $ = selector => document.querySelector(selector);
  const storageKey = `wedding-arrivals-v1:${config.slug}`;
  let guests = new Map(), records = [], activeGuest, stream, animation, previousFrame = 0;
  $('#checkin-couple').textContent = `${config.couple.groom.nickname} & ${config.couple.bride.nickname}`;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) records = saved.filter(r => T.validToken(r.token) && typeof r.name === 'string' && Number.isInteger(r.count) && r.count > 0 && r.count <= 20 && Number.isFinite(Date.parse(r.at)));
  } catch { $('#scan-status').textContent = 'Catatan browser tidak bisa dibaca. Periksa pengaturan penyimpanan sebelum digunakan.'; }
  function renderRecords() {
    $('#arrivals').replaceChildren();
    records.slice().reverse().forEach(row => {
      const li = document.createElement('li'), name = document.createElement('strong'), detail = document.createElement('span');
      name.textContent = row.name;
      detail.textContent = `${row.count} orang · ${new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short', timeZone: config.timeZone }).format(new Date(row.at))} ${config.timeZoneLabel}`;
      li.append(name, detail); $('#arrivals').append(li);
    });
    $('#arrival-total').textContent = `${records.length} undangan · ${records.reduce((sum, row) => sum + row.count, 0)} orang tercatat`;
    $('#export-arrivals').disabled = !records.length;
  }
  renderRecords();
  function loadGuests() {
    stopCamera(); guests = new Map(); activeGuest = null; $('#arrival-card').hidden = true;
    try {
      const saved = JSON.parse(localStorage.getItem(`wedding-roster-v1:${config.slug}`) || 'null');
      if (saved) guests = T.validateManifest(saved, config.slug);
      $('#roster-status').textContent = guests.size ? `${guests.size} undangan siap diperiksa.` : 'Belum ada tamu yang ditentukan. Isi nama di Kelola Tamu.';
      $('#scan-status').textContent = guests.size ? 'Pindai QR tamu untuk melihat nama undangan.' : 'Tentukan nama tamu di Kelola Tamu sebelum memindai.';
    } catch { $('#roster-status').textContent = 'Daftar tersimpan tidak dapat dibaca. Atur kembali melalui Kelola Tamu.'; }
    for (const id of ['#start-camera', '#qr-image', '#read-code']) $(id).disabled = !guests.size;
  }
  loadGuests();
  window.addEventListener('storage', event => { if (event.key === `wedding-roster-v1:${config.slug}`) loadGuests(); });
  function readCode(value) {
    activeGuest = null; $('#arrival-card').hidden = true;
    try {
      const token = T.parse(value, config.slug), guest = guests.get(token);
      if (!guest) throw new Error('QR tidak terdaftar pada daftar tamu yang ditentukan.');
      if (records.some(row => row.token === token)) { $('#scan-status').textContent = `${guest.name} sudah tercatat hadir. Tidak dicatat dua kali.`; return; }
      activeGuest = guest; $('#arrival-name').textContent = guest.name; $('#arrival-count').value = '1';
      $('#arrival-card').hidden = false; $('#scan-status').textContent = 'QR cocok. Pastikan nama dan jumlah orang sebelum mencatat.';
    } catch (error) { $('#scan-status').textContent = error.message; }
  }
  $('#read-code').addEventListener('click', () => readCode($('#qr-text').value));
  $('#confirm-arrival').addEventListener('click', () => {
    if (!activeGuest || !$('#arrival-count').reportValidity()) return;
    if (records.some(row => row.token === activeGuest.token)) { readCode(T.payload(config.slug, activeGuest.token)); return; }
    const row = { ...activeGuest, count: Number($('#arrival-count').value), at: new Date().toISOString() }, next = [...records, row];
    try { localStorage.setItem(storageKey, JSON.stringify(next)); }
    catch { $('#scan-status').textContent = 'Kehadiran belum tersimpan. Penyimpanan browser tidak tersedia atau penuh; jangan tutup halaman.'; return; }
    records = next; activeGuest = null; $('#arrival-card').hidden = true;
    $('#scan-status').textContent = `${row.name} tercatat hadir. Silakan pindai tamu berikutnya.`; renderRecords();
  });
  function decode(image, width, height) {
    const canvas = $('#scan-canvas'); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(image, 0, 0, width, height);
    const pixels = ctx.getImageData(0, 0, width, height);
    return window.jsQR(pixels.data, width, height, { inversionAttempts: 'dontInvert' })?.data;
  }
  function stopCamera() {
    cancelAnimationFrame(animation); stream?.getTracks().forEach(track => track.stop()); stream = null;
    $('#camera').srcObject = null; $('.scanner-view').hidden = true; $('#stop-camera').hidden = true; $('#start-camera').disabled = !guests.size;
  }
  $('#start-camera').addEventListener('click', async () => {
    if (!guests.size) return;
    activeGuest = null; $('#arrival-card').hidden = true;
    if (!navigator.mediaDevices?.getUserMedia) { $('#scan-status').textContent = 'Kamera memerlukan HTTPS atau localhost. Gunakan foto QR jika kamera tidak tersedia.'; return; }
    try {
      $('#start-camera').disabled = true;
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 960 } }, audio: false });
      $('#camera').srcObject = stream; $('.scanner-view').hidden = false; $('#stop-camera').hidden = false; await $('#camera').play();
      $('#scan-status').textContent = 'Arahkan kamera ke QR tamu.';
      function frame(time) {
        if (!stream) return;
        if (time - previousFrame > 220 && $('#camera').readyState >= 2) {
          previousFrame = time;
          const video = $('#camera'), scale = Math.min(1, 960 / video.videoWidth);
          const code = decode(video, Math.round(video.videoWidth * scale), Math.round(video.videoHeight * scale));
          if (code) { stopCamera(); readCode(code); return; }
        }
        animation = requestAnimationFrame(frame);
      }
      animation = requestAnimationFrame(frame);
    } catch { stopCamera(); $('#scan-status').textContent = 'Kamera tidak dapat dibuka. Izinkan akses kamera atau pilih foto QR.'; }
  });
  $('#stop-camera').addEventListener('click', stopCamera);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); else loadGuests(); });
  window.addEventListener('pagehide', stopCamera);
  $('#qr-image').addEventListener('change', async event => {
    stopCamera();
    activeGuest = null; $('#arrival-card').hidden = true;
    const file = event.target.files[0];
    if (!file || file.size > 12000000) { $('#scan-status').textContent = 'Pilih foto QR di bawah 12 MB.'; return; }
    let url;
    try {
      url = URL.createObjectURL(file); const image = new Image(); image.src = url; await image.decode();
      const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      const code = decode(image, Math.round(image.width * scale), Math.round(image.height * scale));
      if (!code) throw new Error('QR tidak terbaca. Pilih gambar yang lebih jelas.');
      readCode(code);
    } catch (error) { activeGuest = null; $('#arrival-card').hidden = true; $('#scan-status').textContent = error.message || 'Gambar tidak dapat dibaca.'; }
    finally { if (url) URL.revokeObjectURL(url); event.target.value = ''; }
  });
  $('#export-arrivals').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([C.csv([['Nama Tamu', 'Jumlah Orang', 'Waktu Datang ISO'], ...records.map(r => [r.name, r.count, r.at])])], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a'); link.href = url; link.download = `kehadiran-${config.slug}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
