import { createSeed } from './store.js';

/**
 * Penyimpanan di Redis (Upstash, lewat Vercel Marketplace). Seluruh daftar tugas disimpan
 * sebagai satu nilai JSON. `redis` cukup punya get(key) dan set(key, value) (klien @upstash/redis).
 * Antarmuka sama dengan createStore (berkas JSON): { list, mutate }.
 */
export function createRedisStore(redis, key = 'tugasku:tasks') {
  let queue = Promise.resolve(); // serialisasi tulis dalam satu instans

  async function read() {
    let data = await redis.get(key);
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        data = null;
      }
    }
    // Belum ada data (atau rusak): mulai dari lima tugas contoh (selaras US-06 kriteria 4).
    return Array.isArray(data) ? data : createSeed();
  }

  function mutate(fn) {
    const run = queue.then(async () => {
      const tasks = await read();
      const result = await fn(tasks);
      await redis.set(key, tasks);
      return result;
    });
    queue = run.catch(() => {});
    return run;
  }

  return { list: read, mutate };
}
