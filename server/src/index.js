import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataFile = process.env.DATA_FILE || path.join(here, '..', 'data', 'tasks.json');
const port = Number(process.env.PORT) || 3001;
const corsOrigin = process.env.CORS_ORIGIN || '*'; // isi dengan https://tugasku-omega.vercel.app di produksi

createApp({ dataFile, corsOrigin }).listen(port, () =>
  console.log(`TugasKu server di http://localhost:${port} (data: ${dataFile})`),
);
