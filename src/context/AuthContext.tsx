/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { KEYS, readJSON, removeKey, writeJSON } from '../lib/storage';
import type { User } from '../lib/types';

export const DEMO_EMAIL = 'geraldy@tugasku.id';
export const DEMO_PASSWORD = 'tugasku123';

type Result = { ok: true } | { ok: false; error: string };

interface RegisterInput {
  name: string;
  email: string;
  nim: string;
  password: string;
}

interface Ctx {
  user: User | null;
  register: (input: RegisterInput) => Promise<Result>;
  login: (email: string, password: string, remember: boolean) => Promise<Result>;
  loginDemo: () => Promise<void>;
  loginGoogle: (name: string, email: string) => Promise<Result>;
  resetPassword: (email: string, password: string) => Promise<Result>;
  changePassword: (current: string, next: string) => Promise<Result>;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'nim' | 'major'>>) => void;
  logout: () => void;
}

const AuthContext = createContext<Ctx | null>(null);

async function hash(salt: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(salt + password);
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return btoa(salt + password);
}

const newSalt = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
const newId = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
const normEmail = (e: string) => e.trim().toLowerCase();

const getUsers = () => readJSON<User[]>(KEYS.users, []);
const setUsers = (u: User[]) => writeJSON(KEYS.users, u);

function readSession(): string | null {
  return (
    readJSON<string | null>(KEYS.session, null) ??
    readJSON<string | null>(KEYS.session, null, true)
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(readSession);
  const [users, setUsersState] = useState<User[]>(getUsers);

  const user = useMemo(() => users.find((u) => u.id === userId) ?? null, [users, userId]);

  const persist = useCallback((next: User[]) => {
    setUsers(next);
    setUsersState(next);
  }, []);

  const startSession = useCallback((id: string, remember: boolean) => {
    removeKey(KEYS.session);
    removeKey(KEYS.session, true);
    writeJSON(KEYS.session, id, !remember);
    setUserId(id);
  }, []);

  const register: Ctx['register'] = async ({ name, email, nim, password }) => {
    const mail = normEmail(email);
    if (getUsers().some((u) => u.email === mail)) {
      return { ok: false, error: 'Email ini sudah terdaftar. Silakan masuk.' };
    }
    const salt = newSalt();
    const created: User = {
      id: newId(),
      name: name.trim(),
      email: mail,
      nim: nim.trim(),
      major: '',
      salt,
      passHash: await hash(salt, password),
      provider: 'email',
    };
    persist([...getUsers(), created]);
    startSession(created.id, true);
    return { ok: true };
  };

  const login: Ctx['login'] = async (email, password, remember) => {
    const found = getUsers().find((u) => u.email === normEmail(email));
    if (!found || found.provider !== 'email') {
      return { ok: false, error: 'Email atau password salah.' };
    }
    if ((await hash(found.salt, password)) !== found.passHash) {
      return { ok: false, error: 'Email atau password salah.' };
    }
    setUsersState(getUsers());
    startSession(found.id, remember);
    return { ok: true };
  };

  const loginDemo: Ctx['loginDemo'] = async () => {
    let demo = getUsers().find((u) => u.email === DEMO_EMAIL);
    if (!demo) {
      const salt = newSalt();
      demo = {
        id: 'demo-geraldy',
        name: 'Geraldy Fauzy Setyabudi',
        email: DEMO_EMAIL,
        nim: '251711010',
        major: 'Informatika',
        salt,
        passHash: await hash(salt, DEMO_PASSWORD),
        provider: 'email',
      };
      persist([...getUsers(), demo]);
    }
    startSession(demo.id, true);
  };

  const loginGoogle: Ctx['loginGoogle'] = async (name, email) => {
    const mail = normEmail(email);
    let found = getUsers().find((u) => u.email === mail);
    if (found && found.provider !== 'google') {
      return {
        ok: false,
        error: 'Email ini terdaftar dengan password. Masuk memakai password.',
      };
    }
    if (!found) {
      found = {
        id: newId(),
        name: name.trim(),
        email: mail,
        nim: '',
        major: '',
        salt: '',
        passHash: '',
        provider: 'google',
      };
      persist([...getUsers(), found]);
    } else {
      setUsersState(getUsers());
    }
    startSession(found.id, true);
    return { ok: true };
  };

  const resetPassword: Ctx['resetPassword'] = async (email, password) => {
    const all = getUsers();
    const found = all.find((u) => u.email === normEmail(email) && u.provider === 'email');
    if (!found) return { ok: false, error: 'Email tidak ditemukan di perangkat ini.' };
    const salt = newSalt();
    const passHash = await hash(salt, password);
    persist(all.map((u) => (u.id === found.id ? { ...u, salt, passHash } : u)));
    return { ok: true };
  };

  const changePassword: Ctx['changePassword'] = async (current, next) => {
    if (!user || user.provider !== 'email')
      return { ok: false, error: 'Akun ini tidak memakai password.' };
    if ((await hash(user.salt, current)) !== user.passHash) {
      return { ok: false, error: 'Password saat ini salah.' };
    }
    const salt = newSalt();
    const passHash = await hash(salt, next);
    persist(getUsers().map((u) => (u.id === user.id ? { ...u, salt, passHash } : u)));
    return { ok: true };
  };

  const updateProfile: Ctx['updateProfile'] = (patch) => {
    if (!user) return;
    persist(getUsers().map((u) => (u.id === user.id ? { ...u, ...patch } : u)));
  };

  const logout = () => {
    removeKey(KEYS.session);
    removeKey(KEYS.session, true);
    setUserId(null);
  };

  const value: Ctx = {
    user,
    register,
    login,
    loginDemo,
    loginGoogle,
    resetPassword,
    changePassword,
    updateProfile,
    logout,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Ctx {
  const c = useContext(AuthContext);
  if (!c) throw new Error('useAuth harus di dalam AuthProvider');
  return c;
}
