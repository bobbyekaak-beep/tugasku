import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { createStore } from './store.js';
import { validateTask, normalize } from './validation.js';

const MAX_BODY = 100 * 1024;

/**
 * Pembuat penangan permintaan (req, res). Dipakai server lokal (createApp) dan fungsi Vercel (api/).
 * `store` bisa disuntikkan (Redis di Vercel); bila tidak ada, dipakai berkas JSON di `dataFile`.
 */
export function createHandler({
  dataFile,
  store = createStore(dataFile),
  corsOrigin = '*',
} = {}) {
  function send(res, status, body) {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end(body === undefined ? '' : JSON.stringify(body));
  }
  const err = (res, status, code, message, fields) =>
    send(res, status, { error: { code, message, ...(fields ? { fields } : {}) } });

  function checkBody(val) {
    if (val === null || typeof val !== 'object' || Array.isArray(val)) throw new Error();
    return val;
  }

  function readJson(req) {
    return new Promise((resolve, reject) => {
      // Di Vercel, isi permintaan bisa sudah diurai oleh platform (req.body).
      let pre;
      try {
        pre = req.body;
      } catch {
        return reject(new Error('BAD_JSON'));
      }
      if (pre !== undefined) {
        try {
          const raw = Buffer.isBuffer(pre) ? pre.toString('utf8') : pre;
          return resolve(
            checkBody(typeof raw === 'string' ? JSON.parse(raw || '{}') : raw),
          );
        } catch {
          return reject(new Error('BAD_JSON'));
        }
      }
      let size = 0;
      const chunks = [];
      req.on('data', (c) => {
        size += c.length;
        if (size > MAX_BODY) {
          reject(new Error('TOO_BIG'));
          req.destroy();
        } else chunks.push(c);
      });
      req.on('end', () => {
        try {
          const raw = Buffer.concat(chunks).toString('utf8');
          resolve(checkBody(raw ? JSON.parse(raw) : {}));
        } catch {
          reject(new Error('BAD_JSON'));
        }
      });
      req.on('error', reject);
    });
  }

  return async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname.replace(/\/+$/, '') || '/';
      if (req.method === 'OPTIONS') return send(res, 204);

      if (path === '/api/health' && req.method === 'GET')
        return send(res, 200, { ok: true });

      if (path === '/api/tasks' && req.method === 'GET')
        return send(res, 200, { tasks: await store.list() });

      if (path === '/api/tasks' && req.method === 'POST') {
        let body;
        try {
          body = await readJson(req);
        } catch {
          return err(res, 400, 'VALIDATION_ERROR', 'Isian tugas belum benar', {
            body: 'Isi permintaan bukan JSON yang sah',
          });
        }
        const fields = validateTask(body);
        if (Object.keys(fields).length)
          return err(res, 400, 'VALIDATION_ERROR', 'Isian tugas belum benar', fields);
        const task = {
          id: randomUUID().replace(/-/g, '').slice(0, 8),
          ...normalize(body),
          done: false,
        };
        await store.mutate((tasks) => {
          tasks.push(task);
        });
        return send(res, 201, { task });
      }

      const m = path.match(/^\/api\/tasks\/([^/]+)$/);
      if (m && req.method === 'PATCH') {
        const id = decodeURIComponent(m[1]);
        let body;
        try {
          body = await readJson(req);
        } catch {
          return err(res, 400, 'VALIDATION_ERROR', 'Isian tugas belum benar', {
            body: 'Isi permintaan bukan JSON yang sah',
          });
        }
        const fields = validateTask(body, { partial: true });
        if (Object.keys(fields).length)
          return err(res, 400, 'VALIDATION_ERROR', 'Isian tugas belum benar', fields);
        const updated = await store.mutate((tasks) => {
          const t = tasks.find((x) => x.id === id);
          if (!t) return null;
          for (const k of [
            'title',
            'course',
            'type',
            'dueDate',
            'notes',
            'done',
            'cancelled',
            'closedAt',
          ])
            if (Object.prototype.hasOwnProperty.call(body, k))
              t[k] = k === 'title' ? String(body[k]).trim() : body[k];
          return t;
        });
        if (!updated) return err(res, 404, 'NOT_FOUND', 'Tugas tidak ditemukan');
        return send(res, 200, { task: updated });
      }

      if (m && req.method === 'DELETE') {
        const id = decodeURIComponent(m[1]);
        const deleted = await store.mutate((tasks) => {
          const index = tasks.findIndex((t) => t.id === id);
          if (index < 0) return false;
          tasks.splice(index, 1);
          return true;
        });
        if (!deleted) return err(res, 404, 'NOT_FOUND', 'Tugas tidak ditemukan');
        return send(res, 204);
      }

      return err(res, 404, 'NOT_FOUND', 'Alamat tidak ditemukan');
    } catch (e) {
      console.error(e);
      return err(res, 500, 'STORAGE_ERROR', 'Server gagal memproses permintaan');
    }
  };
}

export function createApp(options = {}) {
  return http.createServer(createHandler(options));
}
