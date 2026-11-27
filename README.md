# Undangan Pernikahan Digital

Undangan statis berbahasa Indonesia, HTML/CSS/JavaScript vanilla tanpa database, akun, proses build, atau instalasi paket. Pembuatan dan pembacaan QR memakai dua pustaka lokal berlisensi terbuka. Siap dibuka lokal dan diunggah ke hosting statis. Belum dipublikasikan.

Tema ivory, sage green, dan emas lembut. Kedua foto berasal dari berkas yang diberikan pengguna dan disalin menjadi JPEG teroptimasi, total sekitar 540 KB. Berkas asli di Downloads tetap utuh. Foto tidak digunakan untuk menyimpulkan identitas orang di dalamnya.

**Mempelai: Alfian Mahendra & Novia Irdasari, disingkat Alfian & Novia. Tanggal dan waktu pada 20 Desember 2026 belum dikonfirmasi pemilik.** Nova Irdasari & Keluarga dan Lia Amanda & Keluarga digunakan sebagai contoh penerima undangan, bukan mempelai. Lokasi memakai tautan Pelindo Tower yang diberikan pengguna, sementara dipasang untuk akad dan resepsi. Nomor panitia dan rekening belum diberikan.

## Membuka undangan

Dari Terminal:

```sh
cd '/Users/liaamanda/undangan nikah digital'
python3 -m http.server 8000 --bind 127.0.0.1
```

Buka http://127.0.0.1:8000/ di browser. Tekan Ctrl+C di Terminal untuk menghentikan server. Tidak perlu `npm install`.

Contoh tautan personalisasi nama (tanpa QR; untuk QR gunakan pembuat link):

- [Nova Irdasari & Keluarga](http://127.0.0.1:8000/?to=Nova%20Irdasari%20%26%20Keluarga)
- [Lia Amanda & Keluarga](http://127.0.0.1:8000/?to=Lia%20Amanda%20%26%20Keluarga)
- [Pembuat link tamu](http://127.0.0.1:8000/admin/link-generator.html)

Alamat localhost hanya dapat dibuka dari komputer yang menjalankan server. Setelah diterbitkan, gunakan domain hosting sebagai URL dasar; jangan kirim link localhost ke tamu.

Lokasi saat ini: [Pelindo Tower](https://maps.app.goo.gl/8wb2czyvFjzk9JqD8), Jl. Yos Sudarso No. 9, Rawabadak Utara, Koja, Jakarta Utara 14230. Alamat dicocokkan dengan [publikasi resmi Pelindo](https://pelindo.co.id/download/id-laporan-keberlanjutan-tahun-2025). Tautan yang sama dipakai pada kedua acara; ganti salah satunya jika akad dan resepsi berbeda tempat. Lantai/ruangan belum ditentukan.

## Mengubah isi

Edit **`assets/js/config.js`**. Inilah sumber data utama, dimuat sebelum kode tampilan. Jangan mengubah nama dan tanggal satu per satu di HTML.

| Data | Konfigurasi |
| --- | --- |
| Tampilan undangan | `isDemo: false`; label demo dan catatan contoh disembunyikan |
| Nama dan keluarga | `couple.groom` / `couple.bride`: `nickname`, `fullName`, `parents` |
| Foto profil opsional | `couple.groom.photo`, `couple.bride.photo`; kosong berarti disembunyikan |
| Instagram opsional | `couple.groom.instagram`, `couple.bride.instagram`; URL HTTPS |
| Foto sampul/cerita | `photos.cover`, `photos.story`; path relatif dari `index.html` |
| Salam, cerita, penutup | `text` |
| Tema | `theme.ivory`, `theme.sage`, `theme.gold`; warna CSS |
| Jadwal dan lokasi | `events`; setiap acara memiliki tanggal, jam, tempat, dan Maps tersendiri |
| Acara utama countdown | `countdownEventId`, sesuai `id` acara yang aktif |
| Galeri | `gallery`: daftar `{ src, alt, caption }` |
| Kredit | `branding.label` dan `branding.url` (opsional) |

Contoh mengisi acara:

```javascript
{
  id: 'akad',
  enabled: true,
  title: 'Akad Nikah',
  startAt: '2026-12-20T09:00:00+07:00',
  endAt: '2026-12-20T10:00:00+07:00',
  venue: 'Ganti dengan nama tempat asli',
  address: 'Ganti dengan alamat lengkap asli',
  mapsUrl: '' // Tempel tautan HTTPS Google Maps setelah lokasinya pasti.
}
```

Set `enabled: false` untuk menyembunyikan suatu acara. Maps kosong atau tidak valid tidak menghasilkan tombol. Hari dihitung otomatis dari tanggal. Countdown berhenti dengan “Waktu acara telah tiba” ketika waktu mulai tercapai; tidak menyimpulkan acara selesai. Tanggal tanpa offset ditolak oleh countdown.

Zona waktu harus diubah bersama offset tanggal dan label:

| Zona | `timeZone` | `timeZoneLabel` | Offset ISO |
| --- | --- | --- | --- |
| WIB | `Asia/Jakarta` | `WIB` | `+07:00` |
| WITA | `Asia/Makassar` | `WITA` | `+08:00` |
| WIT | `Asia/Jayapura` | `WIT` | `+09:00` |

Setelah mengubah konfigurasi, segarkan salinan HTML statis dan metadata:

```sh
node scripts/sync-fallback.mjs
```

Perintah pemeliharaan opsional ini menggunakan Node tanpa dependency. Ini bukan build untuk menjalankan situs: versi yang diserahkan sudah mempunyai fallback dan dapat langsung diunggah. Jalankan lagi setelah edit supaya informasi tanpa JavaScript dan preview umum tetap cocok dengan konfigurasi. HTML memuat isi pembuka, nama, foto, galeri, serta kartu jadwal dan tautan Maps valid; fitur interaktif memerlukan JavaScript. Jangan menambahkan data rahasia ke konfigurasi, karena seluruh file frontend dapat diakses publik.

## Foto dan musik

Simpan foto yang boleh digunakan di `assets/images/`, lalu ubah path pada konfigurasi. Utamakan WebP/AVIF atau JPEG terkompresi, beri alt text yang sesuai, dan periksa pemotongan foto di layar HP. Aset hilang mendapat ilustrasi pengganti. Font menggunakan font sistem, tanpa permintaan ke penyedia font luar.

Untuk musik, simpan audio yang hak penggunaannya sudah dimiliki, misalnya `assets/audio/lagu.mp3`, lalu isi:

```javascript
music: { enabled: true, src: 'assets/audio/lagu.mp3' }
```

Audio dimuat setelah dibutuhkan. Musik dicoba setelah tombol Buka Undangan ditekan; browser dapat menolak pemutaran. Pengguna bisa mencoba kembali atau menjeda lewat tombol musik. Jika sumber kosong, kontrol disembunyikan; jika audio gagal, muncul keterangan. Musik undangan: **Canon in D for Two Harps — Kevin MacLeod**, instrumental harpa. Rekaman diunduh dari [situs resmi](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN2000015), berlisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Berkas dikonversi dari MP3 ke AAC 96 kbps agar lebih ringan, tanpa dipotong. Volume awal 45%, diputar berulang. Atribusi dan tautan lisensi tersedia di halaman `credits.html`, yang ditautkan sebagai “Kredit” di footer. Keterangan konversi juga ada di halaman tersebut. Pertahankan kredit ini saat menerbitkan; catatan sumber lengkap ada di `assets/audio/MUSIC-LICENSE.txt`. Lagu boleh dipakai termasuk untuk proyek komersial sesuai ketentuan atribusi lisensinya.

## RSVP WhatsApp dan amplop digital

Aktifkan RSVP dengan `rsvp.enabled: true` dan nomor panitia di `rsvp.whatsappNumber`. Gunakan format internasional angka saja, tanpa `+`, spasi, atau angka `0` di awal. Untuk Indonesia, gunakan awalan `62`. Nomor tersebut akan terlihat publik di frontend; gunakan kontak yang memang boleh dipublikasikan.

Formulir membuka pesan WhatsApp berisi nama, pilihan kehadiran, jumlah orang (1–20 ketika hadir), dan pesan opsional (maksimum 1.000 karakter). **Pesan baru terkirim setelah tamu menekan Kirim di WhatsApp.** Tidak ada penyimpanan RSVP, buku tamu publik, atau klaim konfirmasi tersimpan di server. Saat nomor belum valid, formulir disembunyikan.

Amplop digital nonaktif secara default. Untuk mengaktifkan, set `gifts.enabled: true`, lalu masukkan rekening asli yang telah diperiksa di `gifts.accounts` sebagai objek dengan `bank`, `holder`, dan `number` (simpan nomor sebagai string). Kartu yang datanya tidak lengkap tidak ditampilkan. Tombol hanya menyalin nomor dan memberi umpan balik jika berhasil; jika clipboard tidak tersedia, nomor dipilih untuk disalin manual. Fitur ini tidak memproses atau memverifikasi transfer.

## Membuat link dan pesan untuk tamu

1. Buka `admin/link-generator.html` melalui server lokal.
2. Isi URL dasar undangan yang telah dipublikasikan.
3. Masukkan nama satu per baris. Misalnya dua nama penerima di atas.
4. Sesuaikan template pesan menggunakan `[NAMA TAMU]`, `[LINK UNDANGAN]`, dan `[NAMA MEMPELAI]`.
5. Tekan Simpan Daftar & Buat Link; salin link atau pesan untuk tiap tamu, atau unduh CSV.

Maksimum 500 nama berbeda per proses. Nama dirapikan dan dibatasi 120 karakter; duplikat dihapus. URL dibuat memakai `URL`/`URLSearchParams`, sehingga `&`, tanda kutip, spasi, dan karakter Indonesia tetap utuh. Query `to` dibaca sebagai teks, bukan HTML. Nama kosong memakai sapaan umum.

Daftar tamu disimpan di localStorage setelah tombol Simpan Daftar ditekan. Nama dan token tidak dikirim ke server atau ditanam dalam skrip publik. Pemindai panitia menggunakan daftar pada browser yang sama. CSV memiliki BOM UTF-8, escaping tanda kutip/baris, dan perlindungan formula spreadsheet. Saat input berubah, hasil tautan disembunyikan sampai perubahan disimpan. Token tamu dengan nama yang sama dipertahankan saat daftar disimpan ulang. Tidak ada WhatsApp API, broadcast, atau pengiriman otomatis.

Halaman admin tidak memiliki login. **Kecualikan folder `admin`, `tests`, `scripts`, dan README dari upload produksi bila tidak diperlukan**; untuk undangan cukup upload `index.html`, `credits.html`, dan `assets/`. Untuk pemindai panitia di HP melalui HTTPS, sertakan folder `admin`; daftar tamu diatur langsung pada Kelola Tamu di browser perangkat panitia, bukan ditaruh di hosting. Daftar tamu/CSV hasil unduhan sebaiknya tetap di komputer pemilik. `noindex` bukan perlindungan akses. Tautan undangan dapat diteruskan dan parameter nama dapat diedit siapa pun; ini personalisasi, bukan autentikasi. Jangan taruh alamat pribadi tamu atau nomor HP dalam URL.

## Hosting, domain, dan penggunaan ulang

Kode disiapkan untuk repository GitHub yang diminta pengguna. Push repository tidak otomatis menerbitkan website; hosting publik perlu dikonfigurasi terpisah. Tidak ada akun hosting dihubungkan dalam pekerjaan ini.

Untuk Cloudflare Pages, gunakan upload statis melalui dashboard dan pilih folder berisi `index.html`, `credits.html`, dan `assets/`, atau hubungkan repository sebagai situs tanpa build. Untuk Vercel, pilih proyek statis/Other, tanpa framework atau build, dengan direktori output akar file situs. Verifikasi pengaturan di layanan yang dipakai sebelum menerbitkan. Uji lagi dari alamat HTTPS hasil hosting.

Alamat bawaan hosting dapat dipakai tanpa membeli domain sendiri. Domain khusus memerlukan registrasi/perpanjangan dan konfigurasi DNS sesuai petunjuk hosting. Subdomain menggunakan domain induk yang sudah dimiliki, misalnya `pasangan.domainusaha.com`. Tidak ada wildcard DNS atau platform multitenant pada versi ini.

Untuk pasangan berikutnya, duplikasi folder undangan, ganti `config.js` dan asetnya, lalu jalankan penyegaran fallback. Satu pasangan cukup satu folder dengan banyak parameter `?to=...`. Banyak pasangan pada domain yang sama bisa memakai folder `/pasangan-satu/`, `/pasangan-dua/`; seluruh path aset di situs ini relatif. Folder `admin` menggunakan path `../` ke aset milik undangan tersebut.

Tidak ada dependency layanan berbayar wajib untuk versi dasar. Paket gratis mempunyai syarat dan kuota yang dapat berubah; tidak ada janji hosting gratis selamanya. Hosting, domain, backend, database, penyimpanan media, dan layanan pesan memiliki biaya/kuota masing-masing jika ditambahkan.

Dokumentasi resmi yang dicek 27 November 2026 menyatakan **Vercel Hobby untuk penggunaan pribadi nonkomersial**. Proyek undangan berbayar perlu mengecek paket komersial; biaya pengembangan saja juga berkaitan dengan penggunaan komersial. Lihat [Hobby](https://vercel.com/docs/plans/hobby), [harga](https://vercel.com/pricing), dan [fair use](https://vercel.com/docs/limits/fair-use-guidelines). Untuk alternatif, periksa syarat Cloudflare dan [batas Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) sebelum deployment bisnis. Tidak ada pemilihan paket berbayar dalam implementasi ini.

Preview WhatsApp pada hosting statis memakai metadata HTML umum. Nama dari `?to=` tidak otomatis menjadi preview personal tiap penerima. Setelah terbit, tambahkan `og:url` dan `og:image` berupa URL HTTPS absolut milik situs bila ingin preview foto. Tampilan saat ini memakai `isDemo: false`: label demo dan catatan contoh disembunyikan, metadata tidak memuat keterangan contoh. Perubahan ini tidak mengonfirmasi tanggal atau jam acara; jadwal harus tetap diperiksa pemilik.

## Struktur

```text
index.html
credits.html            # Atribusi musik melalui tautan Kredit di footer
assets/
  css/style.css
  js/config.js         # Isi undangan
  js/core.js           # Logika URL, tanggal, CSV, dan RSVP
  js/content.js        # Teks/kartu bersama untuk browser dan fallback
  js/main.js           # Interaksi undangan
  js/tickets.js        # Kode QR pribadi dan pemeriksaan daftar tamu
  vendor/              # Generator/pemindai QR dan lisensi masing-masing
  images/              # Dua foto dan SVG lokal
  audio/               # Musik AAC dan catatan lisensi
admin/
  link-generator.html
  link-generator.js
  admin.css
  check-in.html        # Pemindai panitia
  check-in.js
scripts/sync-fallback.mjs
tests/core.test.cjs
tests/browser.mjs
```

## Pemeriksaan

Pemeriksaan logika tanpa dependency:

```sh
node tests/core.test.cjs
node tests/tickets.test.cjs
```

Pemeriksaan browser memakai Chrome headless lokal melalui DevTools Protocol. Untuk mengulang, jalankan server statis di port 8000 dan Chrome dengan profil sementara serta port debugging 9222, kemudian:

```sh
node tests/browser.mjs
```

Contoh menjalankan Chrome pada macOS (gunakan profil sementara, bukan profil browser pribadi):

```sh
'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  --headless=new --no-first-run --no-default-browser-check --disable-gpu \
  --remote-debugging-port=9222 \
  --user-data-dir=/private/tmp/undangan-chrome-profile about:blank
```

Screenshot pemeriksaan ditulis ke folder sementara `/private/tmp/undangan-*.png`, bukan bagian dari undangan. Lihat `tests/browser.mjs` untuk cakupan aktual. Hasil final pemeriksaan dicatat di `tests/HASIL.md`.

Referensi alur yang disebut pedoman (`https://yoeundangan.com/rafifdevy/HSDWQ3`) dicoba tetapi tidak dapat diakses melalui alat web. Tampilannya tidak ditinjau atau disalin; desain disusun dari pedoman dan foto yang diberikan.


## QR pribadi dan penerima tamu

Tidak perlu impor file. Nama tamu ditentukan langsung oleh pemilik undangan.

1. Pada browser perangkat panitia, buka `admin/link-generator.html` (Kelola Tamu).
2. Isi URL undangan HTTPS dan nama tamu satu per baris, lalu tekan **Simpan Daftar & Buat Link**. Daftar awal kosong; tidak ada tamu yang otomatis ditetapkan oleh kode.
3. Kirim tautan personal yang dihasilkan. Setiap tautan memiliki token acak tersendiri, dan tamu melihat QR di bagian Reservasi. CSV tautan dapat diunduh sebagai cadangan.
4. Buka `admin/check-in.html` pada browser/perangkat yang sama. Daftar langsung tersedia dari penyimpanan browser, tanpa unggah atau impor.
5. Pindai QR lewat kamera atau gambar, periksa nama/jumlah orang, lalu tekan **Catat Kehadiran**. Pemindaian ulang terdeteksi agar tamu tidak dicatat dua kali.
6. Ekspor CSV kehadiran secara berkala untuk cadangan. Kamera memerlukan izin browser dan HTTPS (atau localhost pada komputer). Kamera berhenti saat ditutup atau saat berpindah tab.

Daftar berisi maksimum 500 nama berbeda. Menyimpan ulang nama yang sama mempertahankan token QR-nya. Menghapus nama dari daftar mengeluarkan kode tersebut dari tamu yang dikenali; menambahkan kembali nama yang sudah dihapus menghasilkan kode baru. Perubahan pada isian baru diterapkan setelah Simpan Daftar ditekan.

Kode QR hanya memuat pengenal acara dan token acak 256-bit, tanpa daftar nama. Nama di pemindai berasal dari daftar yang ditentukan pemilik, sehingga mengedit nama di URL tidak mengubah nama yang terdaftar. QR asing atau dari acara lain ditolak. Tautan/QR dapat diteruskan; ini pencocokan undangan, bukan bukti identitas resmi.

**Daftar tamu dan kehadiran tersimpan di browser satu perangkat, belum tersinkron antarperangkat.** Gunakan perangkat panitia yang sama untuk menentukan daftar dan memindai. Jangan menghapus data browser saat acara; ekspor CSV untuk cadangan. Jika ingin mengatur daftar dari laptop lalu memindai di beberapa HP tanpa memindahkan data, dibutuhkan backend dan akses panitia yang belum termasuk versi statis ini. Aplikasi tidak mengklaim data tersimpan ketika penyimpanan browser gagal.

Nama, token, jumlah orang, dan waktu datang tidak masuk repository GitHub. Jangan commit hasil ekspor tamu. `.gitignore` mengecualikan nama file unduhan standar serta folder `.private/`.

Pustaka QR dibundel lokal: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) dan [jsQR](https://github.com/cozmo/jsQR) (Apache-2.0). Lisensi asli disimpan di `assets/vendor/`. Tidak ada layanan QR eksternal yang menerima data tamu.

## Peta di halaman

Peta Google Maps Pelindo Tower ditampilkan langsung di bagian Lokasi acara, dengan pin dan tombol Buka Google Maps. Data berada di `events[].mapsEmbedUrl`; hanya iframe Google Maps HTTPS yang diterima. Peta dimuat secara lazy, membutuhkan internet, dan kontennya disediakan Google. Tombol lokasi tetap tersedia untuk membuka aplikasi Maps jika peta tidak termuat. Tanggal dan jam masih contoh dan harus diganti sebelum undangan dibagikan sebagai undangan resmi.
