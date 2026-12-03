// Penyimpanan Redis (Vercel) dan penangan bersama, diuji dengan Redis tiruan di memori.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRedisStore } from '../src/redisStore.js';
import { createHandler } from '../src/app.js';

function fakeRedis() {
  const m = new Map();
  return {
    get: async (k) => (m.has(k) ? structuredClone(m.get(k)) : null),
    set: async (k, v) => void m.set(k, structuredClone(v)),
  };
}
const body = {
  title: 'Uji Redis',
  course: 'AP1',
  type: 'individu',
  dueDate: '2026-12-10',
  notes: '',
};

function serve(handler) {
  return new Promise((resolve) => {
    const s = http.createServer(handler);
    s.listen(0, () => resolve({ s, base: `http://localhost:${s.address().port}` }));
  });
}
const stop = (s) => new Promise((r) => s.close(r));

test('R1. store Redis kosong memuat lima tugas contoh', async () => {
  const store = createRedisStore(fakeRedis());
  assert.equal((await store.list()).length, 5);
});

test('R2. data bertahan di Redis walau penangan dibuat ulang', async () => {
  const redis = fakeRedis();
  let { s, base } = await serve(createHandler({ store: createRedisStore(redis) }));
  const r = await fetch(base + '/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, 201);
  await stop(s);
  ({ s, base } = await serve(createHandler({ store: createRedisStore(redis) })));
  const j = await (await fetch(base + '/api/tasks')).json();
  assert.ok(j.tasks.some((t) => t.title === 'Uji Redis'));
  await stop(s);
});

test('R3. isi permintaan yang sudah diurai Vercel (req.body) tetap diterima', async () => {
  const handler = createHandler({ store: createRedisStore(fakeRedis()) });
  const { s, base } = await serve(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
    Object.defineProperty(req, 'body', { value: parsed }); // meniru pembantu Vercel
    return handler(req, res);
  });
  const r = await fetch(base + '/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  assert.equal(r.status, 201);
  const empty = await fetch(base + '/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, title: '' }),
  });
  assert.equal(empty.status, 400);
  await stop(s);
});
