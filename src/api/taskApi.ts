import * as local from './taskApi.local';
import * as remote from './taskApi.remote';

export { STORAGE_KEY } from './taskApi.local';
export { TaskApiError } from './taskApi.errors';

/**
 * Memilih lapisan data. VITE_USE_SERVER=true memakai server Node.js (Sprint 2, US-07);
 * selain itu localStorage (Sprint 1). Dibaca saat dipanggil agar mudah diuji.
 */
const impl = () => (import.meta.env.VITE_USE_SERVER === 'true' ? remote : local);

export const listTasks: typeof local.listTasks = () => impl().listTasks();
export const createTask: typeof local.createTask = (input) => impl().createTask(input);
export const updateTask: typeof local.updateTask = (id, changes) =>
  impl().updateTask(id, changes);

export const deleteTask: typeof local.deleteTask = (id) => impl().deleteTask(id);
