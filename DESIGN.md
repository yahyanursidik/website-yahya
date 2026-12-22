# Akar & Nalar

Jurnal karya pribadi **Yahya Nursidik**, Education Consultant & Learning Architect. Pembacanya meliputi guru, orang tua, dan pengelola sekolah. Karya dan tulisan menjadi bukti kerja yang bisa dilihat langsung.

## Identitas

- **Berakar.** Meja belajar, buku dan lanskap terasering memberi konteks pada kerja seorang pendidik. Pertahankan warna asli karya saat memperbarui sampul atau pratinjau.
- **Reflektif.** Gunakan sudut pandang orang pertama dan contoh kegiatan belajar yang konkret. Sisakan ruang di antara judul, tulisan, dan ilustrasi.
- **Sistematis.** Kelompokkan karya menurut medianya. Gunakan kolom yang sama untuk membandingkan judul, kemudian sediakan rincian setelah pembaca memilih karya.

## Warna

Sumber nilai CSS ada di [tokens.css](tokens.css). Gunakan campuran dengan putih untuk memperoleh permukaan kertas dan campuran dengan tinta untuk memperkuat kontras.

| Warna | Nilai | Pemakaian |
| --- | --- | --- |
| Merah Bata | `#8B3828` | Warna khas, bagian awal logo, kata Nalar, tombol utama, pilihan aktif dan tautan. |
| Tinta Indigo | `#282B3D` | Teks utama, garis logo, goresan ilustrasi dan kaki halaman. |
| Lontar | `#EAE0CC` | Kertas jurnal, bidang tulisan dan alas sampul. |
| Bumi | `#AFA187` | Garis pembatas, lapisan kertas dan bingkai. |
| Cahaya | `#D0A34A` | Titik di ujung garis, matahari, serta penanda pilihan. Gunakan tinta untuk tulisan di atas bidang ini. |

## Tipografi dan garis

Newsreader untuk judul dan nama, IBM Plex Sans untuk bacaan dan navigasi. Noto Sans Arabic menangani aksara Arab. Ketiganya tersedia secara lokal. Pertahankan penulisan Akar & Nalar dari kiri ke kanan pada semua bahasa.

*Lines of Thought* mengikuti gerak pena pada [logo](public/images/yahya-nursidik.svg). Tiga kurva dan titik berasal dari SVG pemilik. Latar transparan memungkinkan tanda ini menyatu dengan kertas. [Favicon](public/favicon.svg) memakai garis lebih tebal di atas Lontar. Pertahankan nama Yahya Nursidik di dekat tanda saat menampilkan kepala situs.

Garis di bawah judul berakhir pada satu titik Cahaya. Pola serupa terlihat pada garis terasering dan akar di [ilustrasi meja belajar](public/images/meja-belajar.webp). Ikon tindakan di [Icon.astro](src/components/Icon.astro) memakai garis berujung bulat pada bidang 24 × 24. Logo layanan sosial tetap memakai bentuk layanannya.

## Tata letak dan interaksi

Pertahankan dua jalur awal menuju katalog dan kelas. Di ponsel, narasi mendahului gambar agar tombol segera terjangkau. Bedakan sampul vertikal dengan gambar layar horizontal. Tampilkan gambar asli setelah pembaca membuka detail. Jaga ukuran target sentuh minimal 44 piksel dan indikator fokus yang terlihat.

Di awal katalog, tiga pintasan tersusun dari atas ke bawah dalam urutan Juz Amma, Hijaiyah Play, lalu PahamHitung. Huruf J, perahu kertas dan papan hitung membantu anak mengenali aplikasi. Seluruh baris dapat diketuk. Panah menandai aplikasi yang terbuka di tab baru. Perahu di atas bidang Cahaya membuka permainan di tab yang sama. Entri kategori Aplikasi tetap membuka pratinjau.

Parameter Anti Slop untuk halaman ini adalah ENERGY 2, RHYTHM 3 dan MOTION 1. Gambar berkarakter kuat, variasi susunan mengikuti isi, animasi terbatas pada umpan balik singkat.

## Hijaiyah Play

Bagian [permainan](src/pages/hijaiyah/index.astro) memakai tema petualangan pulau untuk usia 2–4 tahun bersama pendamping. Perahu kertas menandai soal yang sedang dimainkan. Ilustrasi setiap pulau dipakai kembali pada peta, judul permainan, hasil, dan koleksi agar anak bisa mengenali tujuan dari gambarnya.

- Di [gaya permainan](src/hijaiyah.css), biru tua `#143652` dipakai untuk huruf dan teks, hijau laut `#006761` untuk kontrol suara, dan kuning `#FFCA41` untuk tindakan utama. Kertas `#FFFBF3` menjaga latar tetap terang. Mode aksesibilitas mengikuti pilihan di situs utama.
- Nunito untuk nama dan tombol anak, Noto Sans Arabic untuk huruf, IBM Plex Sans untuk panduan orang tua. Nama dan tanda Yahya tetap muncul di kaki halaman.
- Pertahankan dua kartu besar dengan posisi tetap selama satu soal. Contoh dan pilihan ditumpuk di ponsel tegak dan berdampingan pada layar mendatar pendek. Petunjuk, ikon dan bentuk garis membedakan hasil jawaban tanpa bergantung pada warna.
- Biarkan pendamping memilih kapan melanjutkan. Hindari hitung mundur, bunyi otomatis, atau pengurangan progres saat anak mencoba lagi.
