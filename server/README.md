# Server TugasKu (Sprint 2, US-07)

Tanpa dependensi luar; butuh Node.js 20 ke atas.

```
cd server
npm start        # http://localhost:3001
npm test         # 8 kasus API (S2-08)
```

Variabel lingkungan: `PORT` (3001), `DATA_FILE` (server/data/tasks.json), `CORS_ORIGIN`
(isi `https://tugasku-omega.vercel.app` di produksi).

Rute: `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id`, `GET /api/health`.
Bentuk jawaban dan kode galat (VALIDATION_ERROR, NOT_FOUND, STORAGE_ERROR) mengikuti kontrak 8c.

## Menyambungkan ke aplikasi (S2-05)

Sudah tersambung. `src/api/taskApi.ts` memilih `taskApi.remote.ts` (server) bila
`VITE_USE_SERVER=true`, selain itu `taskApi.local.ts` (localStorage).

1. Pengembangan: `.env.development` sudah berisi `VITE_USE_SERVER=true`, dan `vite.config.ts` meneruskan `/api` ke `http://localhost:3001`.
2. Produksi: API berjalan sebagai fungsi Vercel di folder `api/` dengan data di Upstash Redis, satu proyek dengan aplikasi (tanpa `VITE_API_URL`). Langkahnya ada di `docs/sprint2/deploy-vercel.md`.

## Deploy (S2-07)

Berkas JSON butuh disk permanen. Vercel serverless tidak menyimpan berkas antarpermintaan,
jadi host server di layanan yang menyediakan disk atau volume permanen (misalnya Render atau
Railway) lalu pasang `DATA_FILE` ke path volume itu. Bila memakai host tanpa disk permanen,
ganti `store.js` dengan basis data ringan; fungsi `list` dan `mutate` adalah satu-satunya
yang perlu diganti.
