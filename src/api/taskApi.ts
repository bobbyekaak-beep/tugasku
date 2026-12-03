import * as local from './taskApi.local';
import * as remote from './taskApi.remote';

export { STORAGE_KEY, TaskApiError } from './taskApi.local';

const impl = import.meta.env.VITE_USE_SERVER === 'true' ? remote : local;

export const listTasks = impl.listTasks;
export const createTask = impl.createTask;
export const updateTask = impl.updateTask;