import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Icon, type IconName } from '../components/Icon';
import { Button, ConfirmDialog, PageHeader, Segmented, Switch } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import type { Glow, Theme } from '../lib/types';

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

const MENU: { to: string; icon: IconName; label: string }[] = [
  { to: '/profil/akun', icon: 'user', label: 'Akun Saya' },
  { to: '/profil/notifikasi', icon: 'bell', label: 'Notifikasi' },
  { to: '/profil/tampilan', icon: 'moon', label: 'Preferensi Tampilan' },
  { to: '/arsip', icon: 'archive', label: 'Arsip Tugas' },
  { to: '/profil/bantuan', icon: 'help', label: 'Bantuan' },
  { to: '/profil/tentang', icon: 'info', label: 'Tentang TugasKu' },
];

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  if (!user) return null;
  return (
    <section className="page page--narrow profile">
      <div className="profile__head">
        <span className="avatar">{initialsOf(user.name)}</span>
        <h1>{user.name}</h1>
        <p>{[user.nim, user.major].filter(Boolean).join(' – ') || user.email}</p>
      </div>
      <div className="menu glass">
        {MENU.map((m) => (
          <Link key={m.to} to={m.to} className="menu__item">
            <Icon name={m.icon} size={21} />
            <span>{m.label}</span>
            <Icon name="right" size={19} />
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="menu menu--logout glass"
        onClick={() => setConfirm(true)}
      >
        <span className="menu__item menu__item--danger">
          <Icon name="logout" size={21} />
          <span>Keluar</span>
        </span>
      </button>
      {confirm && (
        <ConfirmDialog
          danger
          title="Keluar dari TugasKu?"
          message="Datamu tetap tersimpan di perangkat ini dan muncul lagi saat kamu masuk."
          confirmLabel="Keluar"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            logout();
            navigate('/masuk', { replace: true });
          }}
        />
      )}
    </section>
  );
}

function SubPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="page page--narrow">
      <PageHeader title={title} back="/profil" desktopBack />
      {children}
    </section>
  );
}

function Row({
  title,
  text,
  control,
}: {
  title: string;
  text?: string;
  control: ReactNode;
}) {
  return (
    <div className="row">
      <div>
        <strong>{title}</strong>
        {text && <p>{text}</p>}
      </div>
      {control}
    </div>
  );
}

/* ---------- Akun Saya ---------- */
function AccountSection() {
  const { user, updateProfile, changePassword } = useAuth();
  const { tasks, clearAll } = useTasks();
  const { show } = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [nim, setNim] = useState(user?.nim ?? '');
  const [major, setMajor] = useState(user?.major ?? '');
  const [err, setErr] = useState('');
  const [pw, setPw] = useState({ cur: '', next: '' });
  const [pwErr, setPwErr] = useState('');
  const [wipe, setWipe] = useState(false);
  if (!user) return null;

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) return setErr('Nama minimal 3 karakter.');
    if (nim && !/^\d{6,15}$/.test(nim.trim())) return setErr('NIM berisi 6–15 angka.');
    setErr('');
    updateProfile({ name: name.trim(), nim: nim.trim(), major: major.trim() });
    show('Profil diperbarui');
  };

  const savePw = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) return setPwErr('Password baru minimal 8 karakter.');
    const res = await changePassword(pw.cur, pw.next);
    if (!res.ok) return setPwErr(res.error);
    setPwErr('');
    setPw({ cur: '', next: '' });
    show('Password diganti');
  };

  return (
    <SubPage title="Akun Saya">
      <form className="form glass" onSubmit={save} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="a-name">
            Nama lengkap
          </label>
          <input
            id="a-name"
            className="control"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="a-email">
            Email
          </label>
          <input id="a-email" className="control" value={user.email} readOnly disabled />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="a-nim">
            NIM
          </label>
          <input
            id="a-nim"
            className="control"
            inputMode="numeric"
            value={nim}
            onChange={(e) => setNim(e.target.value)}
          />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="a-major">
            Program studi
          </label>
          <input
            id="a-major"
            className="control"
            placeholder="Contoh: Informatika"
            value={major}
            onChange={(e) => setMajor(e.target.value)}
          />
        </div>
        {err && <p className="form-alert">{err}</p>}
        <Button type="submit" block>
          Simpan Profil
        </Button>
      </form>

      {user.provider === 'email' && (
        <form className="form glass" onSubmit={savePw} noValidate>
          <h3 className="form__title">Ganti password</h3>
          <div className="field">
            <label className="field__label" htmlFor="p-cur">
              Password saat ini
            </label>
            <input
              id="p-cur"
              type="password"
              className="control"
              autoComplete="current-password"
              value={pw.cur}
              onChange={(e) => setPw({ ...pw, cur: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="p-new">
              Password baru
            </label>
            <input
              id="p-new"
              type="password"
              className="control"
              autoComplete="new-password"
              value={pw.next}
              onChange={(e) => setPw({ ...pw, next: e.target.value })}
            />
          </div>
          {pwErr && <p className="form-alert">{pwErr}</p>}
          <Button type="submit" variant="outline" block>
            Ganti Password
          </Button>
        </form>
      )}

      <div className="form glass">
        <h3 className="form__title">Data tugas</h3>
        <p className="muted-text">
          Kamu punya {tasks.length} tugas tersimpan di perangkat ini.
        </p>
        <Button
          variant="danger"
          icon="trash"
          block
          disabled={tasks.length === 0}
          onClick={() => setWipe(true)}
        >
          Hapus Semua Tugas
        </Button>
      </div>
      {wipe && (
        <ConfirmDialog
          danger
          title="Hapus semua tugas?"
          message="Semua tugas, termasuk arsip dan lampiran, dihapus permanen dan tidak bisa dikembalikan."
          confirmLabel="Hapus Semua"
          onClose={() => setWipe(false)}
          onConfirm={() => {
            clearAll();
            show('Semua tugas dihapus');
          }}
        />
      )}
    </SubPage>
  );
}

/* ---------- Notifikasi ---------- */
function NotificationSection() {
  const { settings, update } = useSettings();
  const { show } = useToast();
  const supported = typeof Notification !== 'undefined';

  const toggleBrowser = async (on: boolean) => {
    if (!on) return update({ reminders: false });
    if (!supported) return show('Browser ini tidak mendukung notifikasi');
    const perm =
      Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
    if (perm === 'granted') {
      update({ reminders: true });
      show('Notifikasi tenggat diaktifkan');
    } else {
      show('Izin notifikasi ditolak di browser');
    }
  };

  return (
    <SubPage title="Notifikasi">
      <div className="menu glass settings">
        <Row
          title="Tip di Beranda"
          text="Tampilkan petunjuk singkat di bagian atas Beranda."
          control={
            <Switch
              label="Tip di Beranda"
              checked={settings.showTips}
              onChange={(v) => update({ showTips: v })}
            />
          }
        />
        <Row
          title="Notifikasi tenggat"
          text={
            supported
              ? 'Kirim pemberitahuan browser saat TugasKu dibuka dan ada tugas yang mendekati tenggat.'
              : 'Browser ini tidak mendukung notifikasi.'
          }
          control={
            <Switch
              label="Notifikasi tenggat"
              checked={settings.reminders}
              onChange={toggleBrowser}
            />
          }
        />
        <Row
          title="Ingatkan saat sisa"
          control={
            <div className="select select--sm">
              <select
                aria-label="Ingatkan saat sisa hari"
                value={settings.remindDays}
                onChange={(e) => update({ remindDays: Number(e.target.value) })}
                className="control"
              >
                <option value={0}>Hari H</option>
                <option value={1}>1 hari</option>
                <option value={2}>2 hari</option>
                <option value={3}>3 hari</option>
              </select>
              <Icon name="down" size={16} />
            </div>
          }
        />
      </div>
    </SubPage>
  );
}

/* ---------- Preferensi tampilan ---------- */
function AppearanceSection() {
  const { settings, update } = useSettings();
  return (
    <SubPage title="Preferensi Tampilan">
      <div className="menu glass settings">
        <div className="row row--stack">
          <strong>Tema</strong>
          <Segmented<Theme>
            label="Tema"
            value={settings.theme}
            onChange={(v) => update({ theme: v })}
            options={[
              { value: 'terang', label: 'Terang' },
              { value: 'putih', label: 'Putih polos' },
              { value: 'gelap', label: 'Gelap' },
              { value: 'sistem', label: 'Sistem' },
            ]}
          />
        </div>
        <div className="row row--stack">
          <strong>Cahaya latar</strong>
          <Segmented<Glow>
            label="Intensitas cahaya latar"
            value={settings.glow}
            onChange={(v) => update({ glow: v })}
            options={[
              { value: 'lembut', label: 'Lembut' },
              { value: 'premium', label: 'Premium' },
            ]}
          />
          <p className="muted-text">
            Premium: biru dan ungu dengan glow lebih terasa, menyebar halus di seluruh
            latar.
          </p>
        </div>
        <Row
          title="Animasi latar"
          text="Cahaya bergerak perlahan. Matikan untuk menghemat baterai."
          control={
            <Switch
              label="Animasi latar"
              checked={settings.ambientMotion}
              onChange={(v) => update({ ambientMotion: v })}
            />
          }
        />
      </div>
    </SubPage>
  );
}

/* ---------- Bantuan ---------- */
const FAQ = [
  [
    'Bagaimana menandai tugas selesai?',
    'Ketuk lingkaran di sisi kiri kartu tugas. Tugas pindah ke daftar Selesai dan Arsip. Gunakan "Urungkan" bila salah ketuk.',
  ],
  [
    'Apa arti warna badge tenggat?',
    'Merah untuk tenggat 0–3 hari (atau terlambat), kuning untuk 4–7 hari, dan biru untuk lebih dari 7 hari.',
  ],
  [
    'Di mana data tugas disimpan?',
    'Di browser perangkat ini (localStorage dan IndexedDB). Data tidak dikirim ke server, jadi tidak ikut pindah ke perangkat lain.',
  ],
  [
    'Bagaimana membatalkan atau menghapus tugas?',
    'Buka detail tugas. Pilih "Batalkan tugas" untuk memindahkannya ke Arsip, atau "Hapus" untuk menghapus permanen.',
  ],
  [
    'Format lampiran apa yang didukung?',
    'PDF, DOC, DOCX, dan gambar (PNG, JPG, GIF, WEBP) dengan ukuran maksimal 10 MB per tugas.',
  ],
];

function HelpSection() {
  return (
    <SubPage title="Bantuan">
      <div className="menu glass faq">
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Icon name="down" size={18} />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </SubPage>
  );
}

/* ---------- Tentang ---------- */
function AboutSection() {
  return (
    <SubPage title="Tentang TugasKu">
      <div className="form glass about">
        <p>
          TugasKu membantu mahasiswa mencatat tugas kuliah, melihat mana yang paling dekat
          tenggatnya, dan memantau semuanya lewat kalender.
        </p>
        <h3 className="form__title">Proyek AP1 – Kelompok Josjis</h3>
        <ul>
          <li>Bobby Eka Angga Kusuma (251111021, ketua)</li>
          <li>Tyo Dzaky Kamaludin (251111009)</li>
          <li>Geraldy Fauzy Setiabudi (251111010)</li>
        </ul>
        <p className="muted-text">
          Versi 1.0 • Dibuat dengan React, TypeScript, dan Vite.
        </p>
      </div>
    </SubPage>
  );
}

export function ProfileSectionPage() {
  const { section } = useParams();
  switch (section) {
    case 'akun':
      return <AccountSection />;
    case 'notifikasi':
      return <NotificationSection />;
    case 'tampilan':
      return <AppearanceSection />;
    case 'bantuan':
      return <HelpSection />;
    case 'tentang':
      return <AboutSection />;
    default:
      return <Navigate to="/profil" replace />;
  }
}
