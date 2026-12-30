# TugasKu

Aplikasi web responsif (mobile-first) untuk membantu mahasiswa melihat tugas dari yang paling dekat tenggatnya.

Proyek mata kuliah AP1, Kelompok Josjis:

- Bobby Eka Angga Kusuma (251111021, ketua)
- Tyo Dzaky Kamaludin (251111009)
- Geraldy Fauzy Setiabudi (251111010)

## Fitur skeleton

Aplikasi ini punya dua mode data: localStorage (Sprint 1, bawaan) dan server Node.js di folder `server/` (Sprint 2, US-07). Tampilannya mengikuti `Mockup_P3_Home.pdf`, `Mockup_P3_FiturInti.pdf`, dan `StyleGuide_P3.pdf`.

- Beranda: sapaan, daftar tugas terurut, bagian "Prioritas Mendekati Tenggat", badge sisa hari, dan tombol Tambah Tugas yang tetap di bawah layar saat daftar di-scroll.
- Tambah Tugas: form yang dipakai ulang untuk Ubah Tugas (ketuk kartu di Beranda). Tombol simpan juga tetap di bawah layar saat form di-scroll.
- Navigasi bawah (Beranda, Tugas, Kalender, Profil). Hanya Beranda yang aktif di MVP.
- Halaman not found untuk alamat yang tidak dikenal.
- PWA minimal (Pertemuan 5): aplikasi bisa dipasang di layar utama dan menampilkan halaman offline saat internet putus.
- Di layar lebar (laptop), aplikasi tampil di dalam bingkai iPhone 16 Pro Max seperti mockup. Di HP, bingkai hilang dan aplikasi memenuhi layar.

## Cara menjalankan

Yang dibutuhkan: Node.js 20 atau lebih baru dan Git.

```bash
git clone https://github.com/bobbyekaak-beep/tugasku.git
cd tugasku
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).

Untuk menjalankan dengan server lokal, pakai dua terminal dari folder `tugasku`:

```bash
cd server && npm start # terminal 1
npm run dev            # terminal 2
```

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
tugasku/
├── src/
│   ├── components/   Komponen yang dipakai ulang (TaskCard, DeadlineBadge, BottomNav, Icon, DeviceFrame)
│   ├── pages/        Layar: HomePage, TaskFormPage, NotFoundPage
│   ├── context/      TaskContext, tempat daftar tugas disimpan
│   ├── types/        Tipe data Task
│   ├── utils/        Perhitungan sisa hari dan format tanggal (beserta tes)
│   ├── styles/       variables.css (warna, spacing dari style guide) dan global.css
│   ├── App.tsx       Daftar rute
│   └── main.tsx      Titik masuk aplikasi (juga mendaftarkan service worker)
├── public/           Berkas PWA: manifest.json, sw.js, offline.html, icons/
├── docs/tugas5a/     Skrip pembuat laporan PWA dan tangkapan layar bukti
├── vercel.json       Aturan rute untuk deploy di Vercel
├── .editorconfig     Aturan dasar editor
├── .prettierrc       Aturan Prettier
├── eslint.config.js  Aturan ESLint
├── index.html
└── vite.config.ts
```

## Rute

| Alamat      | Layar                               |
| ----------- | ----------------------------------- |
| `/`         | Beranda                             |
| `/tambah`   | Tambah Tugas                        |
| `/ubah/:id` | Ubah Tugas (memakai form yang sama) |
| lainnya     | Halaman tidak ditemukan             |

## Contoh permintaan API

Jalankan server lokal dulu (`cd server`, lalu `npm start`). Alamatnya `http://localhost:3001`. Contoh di bawah memakai `curl` di Git Bash, macOS, atau Linux.

Cek server:

```bash
curl http://localhost:3001/api/health
```

Ambil semua tugas:

```bash
curl http://localhost:3001/api/tasks
```

Tambah tugas (`title` dan `dueDate` wajib diisi):

```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Laporan Praktikum","type":"individu","dueDate":"2026-12-30"}'
```

Tandai selesai (ganti `ID_TUGAS` dengan `id` dari jawaban di atas):

```bash
curl -X PATCH http://localhost:3001/api/tasks/ID_TUGAS \
  -H "Content-Type: application/json" \
  -d '{"done":true}'
```

Di PowerShell, gunakan `Invoke-RestMethod`:

```powershell
$isi = @{ title = "Laporan Praktikum"; type = "individu"; dueDate = "2026-12-30" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri http://localhost:3001/api/tasks -ContentType "application/json" -Body $isi
```

Isian yang salah dijawab dengan status 400 dan kode `VALIDATION_ERROR`. Tugas yang tidak ditemukan dijawab 404 dengan kode `NOT_FOUND`.

## Komponen reusable

Tiga komponen ada di `src/components`: `Button`, `Card`, dan `FormField`. Gayanya ada di `src/styles/components.css` dan memakai variabel dari `variables.css` (style guide Pertemuan 3). Dokumentasi lengkap (properti, variasi, state, contoh, dan batasan) ada di `docs/tugas5b/AP1_P5_KelompokJosjis_Component_Library.pdf`.

| Komponen    | Dipakai di                                                          |
| ----------- | ------------------------------------------------------------------- |
| `Button`    | Beranda, Tambah atau Ubah Tugas, Halaman tidak ditemukan            |
| `Card`      | Kartu tugas di Beranda                                              |
| `FormField` | Nama tugas, mata kuliah, tanggal tenggat, dan catatan di form tugas |

```tsx
<Button to="/tambah" fullWidth>Tambah Tugas</Button>
<FormField id="title" label="Nama tugas" requirement="wajib" value={title} onChange={...} error={errors.title} />
```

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
- Mode server: jalankan `npm start` di folder `server` (port 3001), lalu `npm run dev` di folder utama. `.env.development` sudah berisi `VITE_USE_SERVER=true` dan Vite meneruskan `/api` ke server lokal. Tanpa variabel itu aplikasi memakai localStorage.
- Untuk produksi di Vercel: isi `VITE_USE_SERVER=true` dan `VITE_API_URL` (alamat server yang sudah di-deploy) di Environment Variables, isi `CORS_ORIGIN` di server dengan `https://tugasku-omega.vercel.app`, lalu deploy ulang. Detail ada di `server/README.md`.

## Penggunaan AI

Rancangan layar, pilihan teknologi, dan struktur proyek berasal dari kelompok kami. Claude (Anthropic) hanya dipakai sebagai alat bantu untuk menyusun kode awal dan merapikan README sesuai arahan kami, dan seluruh isinya sudah kami periksa bersama.
