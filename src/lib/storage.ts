/** Pembungkus localStorage yang aman (tidak melempar galat di mode privat). */
export function readJSON<T>(key: string, fallback: T, session = false): T {
  try {
    const store = session ? sessionStorage : localStorage;
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown, session = false): void {
  try {
    (session ? sessionStorage : localStorage).setItem(key, JSON.stringify(value));
  } catch {
    /* penyimpanan penuh atau diblokir */
  }
}

export function removeKey(key: string, session = false): void {
  try {
    (session ? sessionStorage : localStorage).removeItem(key);
  } catch {
    /* diabaikan */
  }
}

export const KEYS = {
  users: 'tugasku:users',
  session: 'tugasku:session',
  settings: 'tugasku:settings',
  tasks: (userId: string) => `tugasku:tasks:${userId}`,
};
