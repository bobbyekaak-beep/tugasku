export type TaskType = 'individu' | 'kelompok';
export type TaskStatus = 'active' | 'done' | 'cancelled';

export interface Attachment {
  id: string;
  name: string;
  size: number;
  mime: string;
}

export interface Task {
  id: string;
  title: string;
  course: string;
  type: TaskType;
  /** Tenggat, format YYYY-MM-DD */
  dueDate: string;
  notes: string;
  status: TaskStatus;
  attachment?: Attachment;
  createdAt: number;
  /** Tanggal selesai/dibatalkan, format YYYY-MM-DD */
  closedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  nim: string;
  major: string;
  /** SHA-256(salt + password); kosong untuk akun Google contoh */
  passHash: string;
  salt: string;
  provider: 'email' | 'google';
}

export type Theme = 'terang' | 'putih' | 'gelap' | 'sistem';
export type Glow = 'lembut' | 'premium';

export interface Settings {
  onboarded: boolean;
  ambientMotion: boolean;
  /** Notifikasi browser untuk tugas yang mendekati tenggat */
  reminders: boolean;
  /** Pengingat dikirim bila sisa hari <= nilai ini */
  remindDays: number;
  /** Tampilkan pita tip di Beranda */
  showTips: boolean;
  theme: Theme;
  glow: Glow;
}

export const defaultSettings: Settings = {
  onboarded: false,
  ambientMotion: true,
  reminders: false,
  remindDays: 1,
  showTips: true,
  theme: 'terang',
  glow: 'premium',
};
