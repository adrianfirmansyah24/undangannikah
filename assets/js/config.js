// Semua isi undangan diubah dari sini. Tanggal dan waktu belum dikonfirmasi pemilik.
// Setelah mengubah isi, jalankan `node scripts/sync-fallback.mjs` untuk fallback tanpa JS.
window.INVITATION_CONFIG = {
  isDemo: false,
  slug: 'alfian-novia',
  locale: 'id-ID',
  timeZone: 'Asia/Jakarta',
  timeZoneLabel: 'WIB',
  theme: { ivory: '#f8f5ee', sage: '#304b3a', gold: '#806135' },
  couple: {
    groom: { nickname: 'Alfian', fullName: 'Alfian Mahendra', parents: '', photo: '', instagram: '' },
    bride: { nickname: 'Novia', fullName: 'Novia Irdasari', parents: '', photo: '', instagram: '' }
  },
  photos: {
    cover: 'assets/images/wedding.jpg',
    story: 'assets/images/together.jpg'
  },
  text: {
    eyebrow: 'Undangan Pernikahan',
    tagline: 'Beserta keluarga besar',
    greeting: 'Assalamu’alaikum Warahmatullahi Wabarakatuh',
    opening: 'Dengan memohon rahmat dan rida Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami.',
    coupleHeading: 'Alfian & Novia',
    storyHeading: 'Kami yang berbahagia',
    story: 'Kami berharap Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu pada pernikahan kami.',
    closing: 'Terima kasih atas perhatian dan doa restu Bapak/Ibu/Saudara/i.',
    closingGreeting: 'Wassalamu’alaikum Warahmatullahi Wabarakatuh'
  },
  events: [
    { id: 'akad', enabled: true, title: 'Akad Nikah', startAt: '2026-12-20T09:00:00+07:00', endAt: '2026-12-20T10:00:00+07:00', venue: 'Pelindo Tower', address: 'Jl. Yos Sudarso No. 9, Rawabadak Utara, Koja, Jakarta Utara 14230', mapsUrl: 'https://maps.app.goo.gl/8wb2czyvFjzk9JqD8' },
    { id: 'resepsi', enabled: true, title: 'Resepsi Pernikahan', startAt: '2026-12-20T11:00:00+07:00', endAt: '2026-12-20T14:00:00+07:00', venue: 'Pelindo Tower', address: 'Jl. Yos Sudarso No. 9, Rawabadak Utara, Koja, Jakarta Utara 14230', mapsUrl: 'https://maps.app.goo.gl/8wb2czyvFjzk9JqD8', mapsEmbedUrl: 'https://www.google.com/maps?q=Pelindo%20Tower%2C%20Jakarta%20Utara&z=16&output=embed&hl=id' }
  ],
  countdownEventId: 'akad',
  gallery: [
    { src: 'assets/images/wedding.jpg', alt: 'Alfian dan Novia mengenakan busana pernikahan', caption: 'Foto pernikahan' },
    { src: 'assets/images/together.jpg', alt: 'Alfian dan Novia berfoto di alam terbuka', caption: 'Foto bersama' }
  ],
  music: {
    enabled: true,
    src: 'assets/audio/canon-in-d-two-harps.m4a',
    volume: 0.45,
    credit: {
      title: 'Canon in D for Two Harps',
      artist: 'Kevin MacLeod (incompetech.com)',
      sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN2000015',
      artistUrl: 'https://incompetech.com/',
      license: 'CC BY 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
      changes: 'Audio dikonversi dari MP3 ke AAC dan diputar berulang.'
    }
  },
  rsvp: { enabled: false, whatsappNumber: '' },
  gifts: { enabled: false, accounts: [] },
  branding: { label: 'Undangan Alfian & Novia', url: '' }
};
