import { createHandler } from '../../server/src/app.js';
import { store } from './store.js';

// Satu penangan untuk semua rute /api/*. Aplikasi dan API satu alamat, jadi tanpa CORS.
export default createHandler({ store, corsOrigin: process.env.CORS_ORIGIN || '*' });
