# Website Yahya Nursidik

Website Astro dengan Keystatic sebagai pengelola konten. Dalam pengembangan lokal, Keystatic menulis langsung ke filesystem. Pada production, Keystatic memakai GitHub dan menyimpan perubahan ke repository `yahyanursidik/website-yahya`.

## Menjalankan website

Gunakan Node.js 22.23.4 atau lebih baru dan npm 9.6.5 atau lebih baru.
Astro 7 menjalankan React 19 untuk latihan interaktif. Tailwind CSS 4
memakai plugin Vite. Font halaman tersimpan lokal. Pedoman penggunaan logo,
warna, tipografi dan ilustrasi ada di [Akar & Nalar](DESIGN.md).

```bash
npm ci
npm run dev
```

- Website: `http://localhost:4321`
- Keystatic: `http://localhost:4321/keystatic`

## Autentikasi Keystatic melalui GitHub

Salin `.env.example` menjadi `.env`, kemudian isi:

```env
KEYSTATIC_GITHUB_CLIENT_ID=
KEYSTATIC_GITHUB_CLIENT_SECRET=
KEYSTATIC_SECRET=
PUBLIC_KEYSTATIC_GITHUB_APP_SLUG=yahyanursidik-keystatic
```

`KEYSTATIC_SECRET` harus berupa nilai acak yang panjang. Jangan commit file `.env` atau menaruh secret di `netlify.toml`.

Untuk menguji login GitHub pada server lokal, tambahkan sementara:

```env
KEYSTATIC_STORAGE=github
```

Callback URL yang harus terdaftar pada GitHub App:

```text
http://127.0.0.1:4321/api/keystatic/github/oauth/callback
https://yahyanursidik.my.id/api/keystatic/github/oauth/callback
```

GitHub App juga harus terpasang dan diberi akses ke repository `yahyanursidik/website-yahya`.

## Environment variable di Netlify

Tambahkan empat variable berikut melalui **Site configuration → Environment variables**:

- `KEYSTATIC_GITHUB_CLIENT_ID`
- `KEYSTATIC_GITHUB_CLIENT_SECRET`
- `KEYSTATIC_SECRET`
- `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`

Setelah variable tersimpan, jalankan deploy ulang. Panel dapat diakses melalui `https://yahyanursidik.my.id/keystatic` dan perubahan konten akan dibuat sebagai commit di GitHub.

## Pemeriksaan

```bash
npm run check
npm run build
npm test
npm audit
```

## Pilihan bahasa halaman utama

Halaman utama mendukung Indonesia (ID), Inggris (EN), dan Arab (العربية).
Pilihan disimpan di browser. Tautan `/?lang=ar` membuka versi Arab secara
langsung dan mengutamakan bahasa di URL daripada preferensi tersimpan.
Pergantian bahasa mempertahankan bagian halaman yang sedang dibuka.

- Kamus Arab: `src/i18n/ar.ts`, menggunakan teks Inggris yang sudah ada sebagai kunci.
- Utilitas bahasa, metadata, dan format angka: `src/i18n/index.ts`.
- Bahasa Arab memakai arah kanan-ke-kiri (RTL), font Noto Sans Arabic, dan penyesuaian navigasi serta aksesibilitas.
- Di Keystatic, buku dan jadwal memiliki kolom terjemahan Arab opsional. Terjemahan yang diisi pengelola diutamakan; jadwal bawaan memakai kamus. Konten baru tanpa terjemahan tetap memakai teks aslinya.
- Terjemahan antarmuka mengikuti mekanisme JavaScript yang sudah digunakan website. Sampul buku dan tangkapan layar tetap berupa gambar asli; label serta teks alternatifnya diterjemahkan. Ini bukan terjemahan isi berkas PDF atau website eksternal.
- Modul terpisah `/hijaiyah` belum menggunakan sistem bahasa halaman utama ini.

`npm test` memeriksa kelengkapan kamus untuk teks antarmuka, katalog,
portofolio, jadwal, serta format penghitung karya.

## Merawat katalog

- Atur buku bawaan, situs, platform, aplikasi, dan urutan pilihan pertama di `src/pages/index.astro`. Koleksi buku dan jadwal tambahan dibaca dari Keystatic.
- Simpan sampul di `public/images/books` dan tangkapan layar di `public/images/portfolio`. Gunakan PNG, JPG, atau WebP. Saat proses build, Sharp membuat pratinjau di `/pratinjau/`. Untuk sampul bentang berorientasi lanskap, sisi kanan dianggap halaman depan. Dialog tetap menampilkan gambar utuh.
- Isi teks alternatif dan deskripsi yang sesuai dengan isi karya. Jika alamat tujuan belum ada, kosongkan tautannya. Katalog tetap bisa memperlihatkan karya melalui pratinjau.
- Tautan kategori yang bisa dibagikan adalah `/#buku`, `/#portfolio-website`, `/#portfolio-platform`, dan `/#portfolio-experiment`. Tautan lama `/#sistem` menampilkan semua karya digital.

## Merawat Hijaiyah Play

`/hijaiyah` ditujukan untuk anak usia 2–4 tahun bersama pendamping. Empat menu utamanya adalah Beranda, Main, Huruf, dan Progres. Panduan, lembar catatan cetak, dan penghapusan progres ada di `/hijaiyah/parent-guide`.

- Atur isi setiap pulau melalui `src/content/hijaiyah-levels`. Gunakan minimal dua huruf terbit dengan bentuk berbeda. Enam pulau awal meliputi 29 huruf. Pulau terakhir mengulang enam bentuk dari urutan lengkap. Urutan angka pulau juga menentukan ilustrasi di `public/images/hijaiyah/pulau.webp`.
- Perbarui huruf di `src/content/hijaiyah-letters`, petunjuk bentuk dan kelompok serupa di `src/lib/hijaiyah.ts`, serta pengantar panduan di `src/content/hijaiyah/parent-guide.json`.
- Letakkan rekaman yang telah diperiksa di `public/audio` sesuai `audioPath`. Jalankan ulang build agar kartu dan Tebak suara memuat rekaman baru. Huruf tanpa rekaman tetap bisa dilatih secara visual.
- Paket awal berisi 29 nama huruf dari [Waikato Islamic School of Education](https://commons.wikimedia.org/wiki/File:The_Arabic_Alphabet-0Isyy_ZvZR8.webm). Pertahankan [atribusi dan lisensi CC BY 3.0](public/audio/SUMBER.txt) saat membagikan cuplikan dan latihan gabungan. Nama berkas `zay.mp3` mengikuti slug lama. Pengajar menyebutnya Za.
- Untuk menyiapkan ulang cuplikan dari edisi video yang sama dengan FFmpeg dan libmp3lame, jalankan `node scripts/hijaiyah-audio.mjs original.webm hasil-audio` dengan direktori tujuan baru. Periksa hasil di `hasil-audio/audio` dan `hasil-audio/latihan`. Skrip memeriksa sidik berkas sumber, mempertahankan tempo dan memberi jeda pada versi latihan. Pembuatan MP3 ini terpisah dari build situs.
- Tebak suara memuat maksimal lima soal per sesi. Latihan di panduan menggunakan `public/latihan/hijaiyah.mp3` dengan dua pengucapan setiap nama. Saat materi berganti, perbarui juga latihan, durasi, sumber dan catatan makhraj bersama pengajar.
- [Belajar harakat](src/pages/hijaiyah/harakat.astro) memakai `/hijaiyah/harakat?huruf=ba`. Huruf Ba menjadi contoh awal. Kartu Alif dan Hamzah sama-sama membuka أَ إِ أُ. Tanda dan ejaan bantu ada di [harakat.ts](src/lib/harakat.ts). Tiga soal Tebak bunyi tidak mengubah progres pulau.
- Rekaman pendek berada di `public/harakat/{fathah,kasrah,dhammah}/<slug>.mp3`. Pertahankan [sumber, keterangan perubahan dan lisensi AFL 3.0](public/harakat/SUMBER.txt). Setelah pengajar memeriksa klip yang diubah, jalankan `node scripts/harakat-audio.mjs hasil-harakat` memakai FFmpeg dan direktori baru. Simak keempat MP3, salin ke `public/latihan`, lalu sesuaikan durasi di panduan. Berkas TSV memuat waktu awal setiap bunyi dalam detik.
- Jawaban cocok disimpan per peramban dengan kunci `hijaiyah-play-progress`. Upaya yang belum selesai bisa dilanjutkan dari urutan yang masih cocok setelah materi berubah. Tebak suara, coretan, dan daftar centang pendamping tidak memengaruhi progres.
- Jalankan `npm test`, `npm run check`, dan `npm run build` setelah menyunting materi. Periksa kembali alur di ponsel, termasuk pendampingan, putar suara, pengulangan, dan penyimpanan sesi.
