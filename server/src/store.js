import { promises as fs } from 'node:fs';
import path from 'node:path';

function dayFromNow(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Lima tugas contoh (sama dengan mode localStorage di aplikasi). Tanggal relatif terhadap hari
// pertama server dijalankan, lalu tersimpan di berkas JSON.
export function createSeed() {
  const t = (id, title, type, offset, done) => ({
    id,
    title,
    course: title,
    type,
    dueDate: dayFromNow(offset),
    notes: '',
    done,
  });
  return [
    t('1', 'Basis Data Lanjut', 'kelompok', 1, false),
    t('2', 'Finance Technology', 'individu', 3, false),
    t('3', 'Bahasa Indonesia', 'individu', 6, false),
    t('4', 'Agama', 'individu', 12, false),
    t('5', 'Front End', 'kelompok', -1, true),
  ];
}

export function createStore(file) {
  let queue = Promise.resolve(); // serialisasi tulis agar berkas tidak rusak

  async function read() {
    try {
      const data = JSON.parse(await fs.readFile(file, 'utf8'));
      if (!Array.isArray(data)) throw new Error('bukan larik');
      return data;
    } catch (e) {
      if (
        e.code === 'ENOENT' ||
        e instanceof SyntaxError ||
        e.message === 'bukan larik'
      ) {
        // berkas belum ada atau rusak: mulai dari data contoh (selaras US-06 kriteria 4)
        return createSeed();
      }
      throw e;
    }
  }

  async function write(tasks) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(tasks, null, 2));
    await fs.rename(tmp, file); // tulis atomik
  }

  function mutate(fn) {
    const run = queue.then(async () => {
      const tasks = await read();
      const result = await fn(tasks);
      await write(tasks);
      return result;
    });
    queue = run.catch(() => {});
    return run;
  }

  return { list: read, mutate };
}
