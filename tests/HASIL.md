# Hasil pemeriksaan — 27 November 2026

Lingkungan: macOS, Node.js 26.13.1, Python 3.12 sebagai server statis lokal, Google Chrome headless melalui DevTools Protocol. Tidak memasang paket pengujian.

## Lulus

- `node tests/core.test.cjs`: nama, Unicode/batas panjang, encoding URL, protokol, CSV/formula injection, zona waktu, countdown, nomor dan pesan WhatsApp.
- `node tests/tickets.test.cjs`: token acak unik, batas acara, validasi daftar, penolakan duplikat, serta QR yang dibuat lalu dibaca kembali oleh decoder independen.
- `node tests/browser.mjs`: sampul/isi pada lebar 360, 390, 768, 1440 px; tidak ada scroll horizontal. Layar pendek 360 × 640 dengan nama panjang tetap dapat digunakan.
- Nama kosong, panjang, tanda kutip, `&`, dan string `<script>` ditampilkan sebagai teks tanpa eksekusi. Nama lengkap Alfian Mahendra dan Novia Irdasari serta nama singkat Alfian & Novia terpasang.
- Tombol pembuka, fokus, navigasi Enter/Tab, lightbox, Escape, dan pengembalian fokus diperiksa. Preferensi reduced motion diterapkan.
- HTML tanpa JavaScript tetap memuat informasi, foto, jadwal, serta link lokasi.
- Peta Google Maps benar-benar terlihat dengan pin Pelindo Tower pada screenshot layar 390 px. Tombol Maps berisi tautan yang diberikan pengguna. Embed dimuat secara lazy dan tombol lokasi tetap tersedia.
- Musik AAC lokal masuk status putar; tombol jeda/putar, volume 45%, dan loop diperiksa. Sumber audio belum diisi pada sampul. Penolakan autoplay disimulasikan dan ditangani tanpa exception tak tertangani.
- Undangan hanya menampilkan tautan Kredit di footer; judul lagu, pencipta, perubahan, sumber, dan CC BY 4.0 tetap tersedia pada halaman kredit.
- Kelola Tamu menyimpan daftar langsung pada browser, tanpa impor. Setelah halaman dimuat ulang, nama dan token yang sama dipertahankan. Nama tamu tidak ditanam pada konfigurasi publik.
- QR pribadi pada halaman tamu dipindai dari PNG di pemindai panitia. Nama dicocokkan dengan daftar tersimpan, jumlah orang dicatat, kode asing ditolak, dan pemindaian ulang tidak menggandakan catatan.
- Jalur kamera diuji dengan video QR sintetis. Kode terbaca dan stream kamera berhenti setelah pemindaian.
- Catatan kehadiran bertahan setelah reload; CSV yang dihasilkan memuat nama dan jumlah orang yang benar. Data uji dibersihkan dari profil browser sementara.
- RSVP opsional diuji dengan `window.open` diganti: URL pesan WhatsApp ter-encode dengan benar, tanpa mengirim pesan sungguhan. Nomor panitia dan rekening masih kosong/nonaktif pada konfigurasi yang diserahkan.
- Tidak ada exception JavaScript atau respons HTTP gagal pada rangkaian final.

Screenshot sampul HP/desktop, pembuka HP/desktop, map, QR pribadi, dan halaman panitia ditinjau secara visual. Ukuran teks, ketebalan, kontras, serta penempatan tombol diperiksa dari screenshot.

## Batas pemeriksaan

Belum diuji pada HP fisik, Safari, Firefox, atau browser WhatsApp. Kamera fisik dan kualitas suara lewat speaker belum dinilai; kamera menggunakan video sintetis dan audio diperiksa melalui status media Chrome. Tidak ada pengiriman pesan nyata, transfer bank, atau pengujian preview WhatsApp publik. CSV belum dibuka pada aplikasi spreadsheet tertentu.

Daftar dan catatan kehadiran berada pada browser satu perangkat panitia, bukan database server dan belum tersinkron antarperangkat. Tidak ada alur impor file pada versi final. Daftar tamu awal kosong dan diisi oleh pemilik melalui Kelola Tamu. Tanggal/jam masih data contoh; lokasi mengikuti tautan pengguna.

Sumber rekaman dan lisensi diperiksa pada situs resmi Incompetech dan Creative Commons. MP3 dikonversi ke AAC 96 kbps, sekitar 4 MB, tanpa dipotong. Referensi situs undangan pada pedoman tidak berhasil diakses; desain tidak diklaim menyalin referensi tersebut.
