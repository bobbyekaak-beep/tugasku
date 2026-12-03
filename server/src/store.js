import { promises as fs } from "node:fs";
import path from "node:path";

// Contoh bawaan dari kontrak 8c. Ganti dengan lima tugas contoh di aplikasi bila perlu.
const SEED = [
  { id: "1", title: "Basis Data Lanjut", course: "Basis Data Lanjut", type: "kelompok",
    dueDate: "2026-11-19", notes: "", done: false },
];

export function createStore(file) {
  let queue = Promise.resolve(); // serialisasi tulis agar berkas tidak rusak

  async function read() {
    try {
      const data = JSON.parse(await fs.readFile(file, "utf8"));
      if (!Array.isArray(data)) throw new Error("bukan larik");
      return data;
    } catch (e) {
      if (e.code === "ENOENT" || e instanceof SyntaxError || e.message === "bukan larik") {
        // berkas belum ada atau rusak: mulai dari data contoh (selaras US-06 kriteria 4)
        return structuredClone(SEED);
      }
      throw e;
    }
  }

  async function write(tasks) {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = file + ".tmp";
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
