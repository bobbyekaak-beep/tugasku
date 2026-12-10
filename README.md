# TugasKu

Aplikasi web responsif (mobile-first) untuk membantu mahasiswa melihat tugas dari yang paling dekat tenggatnya.

Proyek mata kuliah AP1, Kelompok Josjis:

- Bobby Eka Angga Kusuma (251111021, ketua)
- Tyo Dzaky Kamaludin (251111009)
- Geraldy Fauzy Setiabudi (251111010)

## Fitur

Aplikasi web responsif yang dirancang ulang dari mockup: tampilan HP sama persis dengan mockup, dan di layar lebar berubah menjadi tata letak web dengan sidebar. Tidak ada lagi bingkai iPhone.

- Latar ambient premium: cahaya biru dan ungu yang bergerak pelan dan menyebar halus di seluruh latar, dengan kartu kaca (transparan + blur). Intensitas (Lembut/Premium), animasi, dan tema (Terang/Gelap/Sistem) bisa diatur di Profil > Preferensi Tampilan.
- Pengenalan, Masuk (termasuk Ingat saya, Lupa kata sandi, Masuk dengan Google contoh), dan Daftar akun.
- Beranda: sapaan, tip, Prioritas Mendekati Tenggat, Daftar Tugas Lainnya, ketuk lingkaran untuk selesai (dengan Urungkan).
- Daftar Tugas: pencarian dan filter Semua, Individu, Kelompok, Selesai.
- Tambah dan Ubah Tugas: nama, mata kuliah, jenis, tanggal, catatan, dan lampiran (PDF, DOC, DOCX, gambar, hingga 10 MB).
- Kalender bulanan dengan penanda tugas, agenda per tanggal, dan tombol tambah tugas di tanggal terpilih.
- Detail Tugas: edit, hapus, tandai selesai, batalkan, unduh lampiran.
- Arsip Tugas (Selesai dan Dibatalkan) dengan pencarian, filter, dan urutan.
- Profil: Akun Saya (ubah data dan password, hapus semua tugas), Notifikasi (notifikasi browser untuk tenggat), Preferensi Tampilan, Bantuan, Tentang.
- PWA: bisa dipasang dan menampilkan halaman offline.

Penyimpanan ada di browser (localStorage untuk akun dan tugas, IndexedDB untuk lampiran), jadi data tidak berpindah antar perangkat. Tombol "Coba dengan akun demo" di halaman Masuk membuat akun Geraldy dengan data contoh seperti mockup. Akun baru dimulai kosong. "Masuk dengan Google" masih mode contoh karena belum ada OAuth sungguhan.

## Cara menjalankan

Yang dibutuhkan: Node.js 20 atau lebih baru dan Git.

```bash
git clone https://github.com/bobbyekaak-beep/tugasku.git
cd tugasku
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).

## Skrip

| Perintah               | Fungsi                                    |
| ---------------------- | ----------------------------------------- |
| `npm run dev`          | Menjalankan aplikasi untuk pengembangan   |
| `npm run build`        | Mengecek tipe lalu membuat versi produksi |
| `npm run preview`      | Mencoba hasil build secara lokal          |
| `npm run lint`         | Memeriksa kode dengan ESLint              |
| `npm run format`       | Merapikan semua berkas dengan Prettier    |
| `npm run format:check` | Mengecek kerapian tanpa mengubah berkas   |
| `npm test`             | Menjalankan pengujian dengan Vitest       |

## Struktur folder

```text
src/
├── components/   Brand (logo, latar ambient, ilustrasi), Icon, Shell (sidebar + navigasi bawah), ui (tombol, input, modal, kartu tugas)
├── pages/        Layar: Auth/Onboarding, Home, Tasks, TaskForm, Calendar, Detail, Archive, Profile, NotFound
├── context/      Auth, Task, Settings, Toast
├── lib/          types, storage (localStorage), files (IndexedDB), pdf (PDF contoh)
├── utils/        deadline (sisa hari, format tanggal), tasks (urutan dan prioritas)
├── hooks/        useTaskToggle
└── styles/app.css  Seluruh gaya: token warna, latar ambient, kaca, tata letak HP dan web
```

## Rute

| Alamat | Layar |
| ------ | ----- |
| `/mulai`, `/masuk`, `/daftar` | Pengenalan, Masuk, Daftar |
| `/` | Beranda |
| `/tugas`, `/tugas/baru`, `/tugas/:id`, `/tugas/:id/ubah` | Daftar, Tambah, Detail, Ubah |
| `/kalender`, `/arsip` | Kalender, Arsip |
| `/profil`, `/profil/:section` | Profil dan submenu (akun, notifikasi, tampilan, bantuan, tentang) |

## PWA

Berkas PWA ada di folder `public/`: `manifest.json` (nama, ikon, warna), `sw.js` (service worker), `offline.html` (halaman saat offline), dan `icons/`. Service worker hanya aktif pada hasil build, jadi ujinya begini:

```bash
npm run build
npm run preview
```

Lalu buka Chrome DevTools, tab Application. Cek Manifest, Service Workers, dan centang Offline untuk melihat halaman fallback. Jika isi `sw.js` atau daftar berkas di dalamnya berubah, naikkan nomor versi cache (`tugasku-static-v1` menjadi `v2`). Untuk deploy di Vercel, `vercel.json` mengarahkan semua alamat ke `index.html` agar rute seperti `/tambah` tidak 404.

## Teknologi

React, TypeScript, Vite, React Router, CSS biasa dengan variabel, font Inter (lewat paket Fontsource), ESLint, Prettier, Vitest, dan React Testing Library. Alasan pemilihannya ada di ADR-001.

## Catatan

- Tanggal pada data contoh dibuat relatif terhadap hari ini, jadi badge di Beranda selalu terlihat seperti rancangan mockup.
- Data tersimpan di browser; membersihkan data situs akan menghapusnya.

## Penggunaan AI

Rancangan layar, pilihan teknologi, dan struktur proyek berasal dari kelompok kami. Claude (Anthropic) hanya dipakai sebagai alat bantu untuk menyusun kode awal dan merapikan README sesuai arahan kami, dan seluruh isinya sudah kami periksa bersama.
