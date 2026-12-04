# Arsitektur ringan TugasKu (Sprint 1)

Dokumen ini adalah salinan dari Tugas 8c (Sprint 1 MVP). Bagian yang sudah ada di kode ditandai langsung; server Node.js adalah rencana minggu 2. Aplikasi memakai React, TypeScript, dan React Router. Semua tugas dipegang satu `TaskProvider` supaya Beranda, kartu, dan form selalu melihat data yang sama.

## 1. Komponen

```text
TaskProvider (state global: daftar tugas)
└── App + DeviceFrame (bingkai HP dan BottomNav)
    ├── HomePage (rute /)
    │     FlashMessage, TaskCard (Card, DeadlineBadge, Icon), Button
    ├── TaskFormPage (rute /tambah, /ubah/:id)
    │     FlashMessage, FormField, DeadlineBadge, Button
    └── NotFoundPage (rute lainnya)
          Button
```

Data tidak diambil langsung dari penyimpanan oleh komponen. Semuanya lewat `src/api/taskApi.ts`, jadi ketika server Node.js siap, yang diganti hanya isi tiga fungsi di berkas itu.

```text
TaskProvider (addTask, updateTask, toggleDone)
   └── taskApi.ts (listTasks, createTask, updateTask)
         ├── localStorage            Sprint 1, kunci tugasku.tasks.v1
         └── Server Node.js /api/tasks   minggu 2, kontrak sama (rencana)
```

## 2. Alur rute

| Dari        | Aksi                   | Ke                          |
| ----------- | ---------------------- | --------------------------- |
| `/` Beranda | ketuk Tambah Tugas     | `/tambah` Tambah Tugas      |
| `/tambah`   | Simpan, pesan berhasil | `/` Beranda                 |
| `/` Beranda | ketuk kartu tugas      | `/ubah/:id` Ubah Tugas      |
| `/ubah/:id` | Simpan Perubahan       | `/` Beranda                 |
| `/ubah/:id` | id tidak ada           | `*` Halaman tidak ditemukan |
| `/` Beranda | alamat lain            | `*` Halaman tidak ditemukan |

Pesan berhasil dikirim dari form ke Beranda lewat state rute, lalu state itu dihapus supaya pesan tidak muncul lagi ketika halaman dimuat ulang.

## 3. State lokal dan global

| Data                                          | Letak                  | Alasan                                              |
| --------------------------------------------- | ---------------------- | --------------------------------------------------- |
| `tasks`, `status`, `actionError`              | Global (`TaskContext`) | Dipakai Beranda, kartu, dan form sekaligus.         |
| `title`, `course`, `type`, `dueDate`, `notes` | Lokal (`TaskFormPage`) | Hanya isian form, tidak perlu diketahui layar lain. |
| `errors`, `saving`, `submitError`             | Lokal (`TaskFormPage`) | Hanya berlaku selama form terbuka.                  |
| `flash`, `hintVisible`                        | Lokal (`HomePage`)     | Pesan dan petunjuk hanya tampil di Beranda.         |

## 4. Kontrak data

Kontrak ini disepakati sebelum server ada. Di Sprint 1, `listTasks`, `createTask`, dan `updateTask` di `taskApi.ts` mengembalikan bentuk data yang sama dengan jawaban API di bawah dan melempar `TaskApiError` dengan kode `VALIDATION_ERROR`, `NOT_FOUND`, atau `STORAGE_ERROR`. Data tugas disimpan di localStorage dengan kunci `tugasku.tasks.v1` berupa larik tugas; kunci terpisah `tugasku-hint-dismissed` hanya menyimpan pilihan menutup petunjuk di Beranda. Aturan validasi ada di `src/utils/validation.ts` dan akan dipakai ulang server.

Satu tugas (Task); teks setelah `//` hanya penjelasan dan bukan bagian data:

```jsonc
{
  "id": "b7e2c1f0",
  "title": "Laporan Praktikum Basis Data",
  "course": "Basis Data Lanjut",
  "type": "individu", // "individu" atau "kelompok"
  "dueDate": "2026-11-22", // YYYY-MM-DD
  "notes": "Dikumpulkan lewat e-belajar",
  "done": false,
}
```

### GET /api/tasks (jawaban 200)

Contoh memakai tugas contoh bawaan aplikasi (id 1, judulnya sama dengan nama mata kuliah).

```json
{
  "tasks": [
    {
      "id": "1",
      "title": "Basis Data Lanjut",
      "course": "Basis Data Lanjut",
      "type": "kelompok",
      "dueDate": "2026-11-19",
      "notes": "",
      "done": false
    }
  ]
}
```

### POST /api/tasks (permintaan tanpa `id` dan `done`) dan jawabannya

```jsonc
// permintaan
{ "title": "Laporan Praktikum Basis Data", "course": "Basis Data Lanjut",
  "type": "individu", "dueDate": "2026-11-22", "notes": "" }

// 201 Created
{ "task": { "id": "b7e2c1f0", "title": "Laporan Praktikum Basis Data",
    "course": "Basis Data Lanjut", "type": "individu", "dueDate": "2026-11-22",
    "notes": "", "done": false } }

// 400 Bad Request (misalnya nama kosong)
{ "error": { "code": "VALIDATION_ERROR", "message": "Isian tugas belum benar",
    "fields": { "title": "Nama tugas wajib diisi" } } }
```

### PATCH /api/tasks/:id (sebagian isian, misalnya menandai selesai atau mengubah judul)

```jsonc
// permintaan
{ "done": true }

// 200 OK
{ "task": { "id": "b7e2c1f0", "title": "Laporan Praktikum Basis Data",
    "course": "Basis Data Lanjut", "type": "individu", "dueDate": "2026-11-22",
    "notes": "", "done": true } }

// 404 Not Found
{ "error": { "code": "NOT_FOUND", "message": "Tugas tidak ditemukan" } }
```

Penghapusan tugas sengaja belum ada di kontrak karena di luar dua fitur inti MVP (lihat backlog di Tugas 8e).
