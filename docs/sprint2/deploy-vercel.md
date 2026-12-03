# Deploy TugasKu di Vercel (S2-07)

Aplikasi dan API berada di satu proyek Vercel (`tugasku-omega`), jadi tanpa CORS dan tanpa `VITE_API_URL`.

- Aplikasi: Vite (`dist`), `.env.production` berisi `VITE_USE_SERVER=true`.
- API: fungsi di folder `api/` (`/api/health`, `/api/tasks`, `/api/tasks/:id`). Logikanya sama dengan `server/src`.
- Data: Upstash Redis dari Vercel Marketplace. Variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN` (atau `UPSTASH_REDIS_REST_*`) diisi otomatis saat Redis dihubungkan ke proyek.
- Lokal: server berkas JSON di `server/` tetap dipakai (`npm start` di folder `server`).

## Langkah

1. Vercel, proyek tugasku-omega, Storage, buat atau sambungkan **Upstash for Redis** (Marketplace). Pilih paket, hubungkan ke proyek untuk Production, Preview, dan Development.
2. Commit dan push cabang, buka Pull Request, review, lalu merge ke `main`. Vercel membangun ulang otomatis.
3. Periksa `https://tugasku-omega.vercel.app/api/health` (harus `{"ok":true}`) lalu `/api/tasks` (lima tugas contoh).
4. Buka aplikasi di laptop dan HP, tambah tugas di satu perangkat, lihat di perangkat lain.

## Catatan

- Satu nilai JSON berisi seluruh tugas; tulisan bersamaan dari dua perangkat dapat saling menimpa (yang terakhir menang). Cukup untuk MVP.
- Pratinjau (Preview) Vercel bisa dilindungi login; uji akhir di URL produksi.
