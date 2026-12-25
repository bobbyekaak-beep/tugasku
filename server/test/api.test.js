// S2-08: delapan kasus API (US-07). Jalankan: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync } from 'node:fs';
import { createApp } from '../src/app.js';

const dir = mkdtempSync(path.join(os.tmpdir(), 'tugasku-'));
const dataFile = path.join(dir, 'tasks.json');

function start() {
  return new Promise((resolve) => {
    const s = createApp({ dataFile });
    s.listen(0, () => resolve({ s, base: `http://localhost:${s.address().port}` }));
  });
}
const stop = (s) => new Promise((r) => s.close(r));
const post = (base, body) =>
  fetch(base + '/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
const valid = {
  title: 'Laporan Praktikum',
  course: 'Basis Data Lanjut',
  type: 'individu',
  dueDate: '2026-11-22',
  notes: '',
};

test('API tugas', async (t) => {
  let { s, base } = await start();
  let createdId;

  await t.test('1. GET /api/tasks menjawab 200 dengan { tasks: [...] }', async () => {
    const r = await fetch(base + '/api/tasks');
    const j = await r.json();
    assert.equal(r.status, 200);
    assert.ok(Array.isArray(j.tasks));
    assert.equal(j.tasks.length, 5); // lima tugas contoh
  });
  await t.test('2. POST isian benar menjawab 201 dan done=false', async () => {
    const r = await post(base, valid);
    const j = await r.json();
    assert.equal(r.status, 201);
    assert.equal(j.task.done, false);
    assert.ok(j.task.id);
    createdId = j.task.id;
  });
  await t.test('3. POST nama kosong/spasi menjawab 400 fields.title', async () => {
    const r = await post(base, { ...valid, title: '   ' });
    const j = await r.json();
    assert.equal(r.status, 400);
    assert.equal(j.error.code, 'VALIDATION_ERROR');
    assert.equal(j.error.fields.title, 'Nama tugas wajib diisi');
  });
  await t.test('4. POST nama 81 karakter ditolak 400', async () => {
    const r = await post(base, { ...valid, title: 'a'.repeat(81) });
    const j = await r.json();
    assert.equal(r.status, 400);
    assert.equal(j.error.fields.title, 'Nama tugas maksimal 80 karakter');
  });
  await t.test('5. POST nama tepat 80 karakter diterima 201', async () => {
    const r = await post(base, { ...valid, title: 'a'.repeat(80) });
    assert.equal(r.status, 201);
  });
  await t.test('6. PATCH { done: true } menjawab 200', async () => {
    const r = await fetch(`${base}/api/tasks/${createdId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: true }),
    });
    const j = await r.json();
    assert.equal(r.status, 200);
    assert.equal(j.task.done, true);
    assert.equal(j.task.title, 'Laporan Praktikum');
  });
  await t.test('7. PATCH id tidak ada menjawab 404 NOT_FOUND', async () => {
    const r = await fetch(base + '/api/tasks/tidak-ada', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: true }),
    });
    const j = await r.json();
    assert.equal(r.status, 404);
    assert.equal(j.error.code, 'NOT_FOUND');
  });
  await t.test('8. Data tetap ada setelah server dijalankan ulang', async () => {
    await stop(s);
    ({ s, base } = await start());
    const j = await (await fetch(base + '/api/tasks')).json();
    const t1 = j.tasks.find((x) => x.id === createdId);
    assert.ok(t1);
    assert.equal(t1.done, true);
  });
  await t.test('9. DELETE /api/tasks/:id menghapus tugas', async () => {
    const r = await fetch(`${base}/api/tasks/${createdId}`, {
      method: 'DELETE',
    });
    assert.equal(r.status, 204);
    const j = await (await fetch(base + '/api/tasks')).json();
    assert.equal(
      j.tasks.some((task) => task.id === createdId),
      false,
    );
  });
  await stop(s);
});
