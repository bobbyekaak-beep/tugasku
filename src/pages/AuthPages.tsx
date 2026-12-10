import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo, OnboardIllustration } from '../components/Brand';
import { GoogleG, Icon, type IconName } from '../components/Icon';
import { Button, IconInput, Modal } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AuthLayout({ children, back }: { children: ReactNode; back?: string }) {
  const navigate = useNavigate();
  return (
    <div className="auth">
      <aside className="auth__hero" aria-hidden="true">
        <Logo size={44} stacked={false} />
        <h2>Atur tugas kuliah, tanpa drama tenggat.</h2>
        <p>Catat, kelola, dan pantau semua tugasmu dalam satu tempat yang rapi.</p>
        <OnboardIllustration />
        <ul>
          <li>
            <Icon name="bell" size={18} /> Pengingat tenggat
          </li>
          <li>
            <Icon name="star" size={18} /> Prioritas tugas
          </li>
          <li>
            <Icon name="calendar" size={18} /> Kalender akademik
          </li>
        </ul>
      </aside>
      <section className="auth__panel">
        {back && (
          <button
            type="button"
            className="icon-btn auth__back"
            aria-label="Kembali"
            onClick={() => navigate(back)}
          >
            <Icon name="back" size={22} />
          </button>
        )}
        <div className="auth__card">{children}</div>
      </section>
    </div>
  );
}

/* ---------------- Masuk ---------------- */
export function LoginPage() {
  const { login, loginDemo, loginGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<'google' | 'forgot' | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = 'Masukkan email yang valid';
    if (!password) next.password = 'Password wajib diisi';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const res = await login(email, password, remember);
    setBusy(false);
    if (res.ok) navigate('/', { replace: true });
    else setErrors({ form: res.error });
  };

  return (
    <AuthLayout>
      <Logo size={56} />
      <h1 className="auth__title">Selamat datang kembali!</h1>
      <p className="auth__sub">Masuk untuk melanjutkan</p>

      <form onSubmit={submit} noValidate className="auth__form">
        <IconInput
          icon="mail"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <IconInput
          icon="lock"
          label="Password"
          reveal
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="auth__row">
          <label className="check-label">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span>Ingat saya</span>
          </label>
          <button type="button" className="link-sm" onClick={() => setModal('forgot')}>
            Lupa kata sandi?
          </button>
        </div>
        {errors.form && (
          <p className="form-alert" role="alert">
            {errors.form}
          </p>
        )}
        <Button type="submit" block disabled={busy}>
          {busy ? 'Memproses…' : 'Masuk'}
        </Button>
      </form>

      <div className="divider">
        <span>atau</span>
      </div>
      <Button variant="glass" block onClick={() => setModal('google')}>
        <GoogleG /> Masuk dengan Google
      </Button>
      <p className="auth__foot">
        <Link to="/daftar" className="link-strong">
          Daftar akun
        </Link>
      </p>
      <button
        type="button"
        className="demo-link"
        onClick={async () => {
          await loginDemo();
          navigate('/', { replace: true });
        }}
      >
        <Icon name="sparkles" size={15} /> Coba dengan akun demo (data contoh)
      </button>

      {modal === 'google' && (
        <GoogleModal
          onClose={() => setModal(null)}
          onSubmit={async (name, mail) => {
            const res = await loginGoogle(name, mail);
            if (res.ok) navigate('/', { replace: true });
            return res.ok ? undefined : res.error;
          }}
        />
      )}
      {modal === 'forgot' && (
        <ForgotModal onClose={() => setModal(null)} onReset={resetPassword} />
      )}
    </AuthLayout>
  );
}

function GoogleModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (name: string, email: string) => Promise<string | undefined>;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const go = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !EMAIL_RE.test(email.trim())) {
      setError('Isi nama dan email Google yang valid.');
      return;
    }
    const err = await onSubmit(name, email);
    if (err) setError(err);
  };
  return (
    <Modal title="Masuk dengan Google" onClose={onClose}>
      <form onSubmit={go} className="modal-form" noValidate>
        <p className="modal__text">
          Mode contoh: akun dibuat di perangkat ini saja dan belum terhubung ke Google
          sungguhan.
        </p>
        <IconInput
          icon="user"
          label="Nama"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <IconInput
          icon="mail"
          label="Email Google"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && <p className="form-alert">{error}</p>}
        <Button type="submit" block>
          Lanjutkan
        </Button>
      </form>
    </Modal>
  );
}

function ForgotModal({
  onClose,
  onReset,
}: {
  onClose: () => void;
  onReset: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const go = async (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setError('Masukkan email yang valid.');
    if (password.length < 8) return setError('Password baru minimal 8 karakter.');
    const res = await onReset(email, password);
    if (res.ok) setDone(true);
    else setError(res.error ?? 'Gagal mengatur ulang.');
  };
  return (
    <Modal title="Atur ulang kata sandi" onClose={onClose}>
      {done ? (
        <div className="modal-form">
          <p className="modal__text">
            Password berhasil diganti. Silakan masuk dengan password baru.
          </p>
          <Button block onClick={onClose}>
            Oke
          </Button>
        </div>
      ) : (
        <form onSubmit={go} className="modal-form" noValidate>
          <p className="modal__text">
            Data akun disimpan di perangkat ini, jadi password baru bisa langsung dibuat
            dengan email terdaftar.
          </p>
          <IconInput
            icon="mail"
            label="Email terdaftar"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <IconInput
            icon="lock"
            label="Password baru"
            reveal
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="form-alert">{error}</p>}
          <Button type="submit" block>
            Simpan password baru
          </Button>
        </form>
      )}
    </Modal>
  );
}

/* ---------------- Daftar ---------------- */
export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', nim: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (f.name.trim().length < 3) next.name = 'Nama lengkap minimal 3 karakter';
    if (!EMAIL_RE.test(f.email.trim())) next.email = 'Masukkan email yang valid';
    if (!/^\d{6,15}$/.test(f.nim.trim())) next.nim = 'NIM berisi 6–15 angka';
    if (f.password.length < 8) next.password = 'Password minimal 8 karakter';
    if (f.confirm !== f.password) next.confirm = 'Konfirmasi password tidak sama';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const res = await register(f);
    setBusy(false);
    if (res.ok) navigate('/', { replace: true });
    else setErrors({ email: res.error });
  };

  return (
    <AuthLayout back="/masuk">
      <Logo size={44} />
      <h1 className="auth__title">Buat Akun Baru</h1>
      <p className="auth__sub">Bergabunglah dengan TugasKu</p>
      <form onSubmit={submit} noValidate className="auth__form">
        <IconInput
          icon="user"
          label="Nama Lengkap"
          autoComplete="name"
          value={f.name}
          onChange={set('name')}
          error={errors.name}
        />
        <IconInput
          icon="mail"
          label="Email"
          type="email"
          autoComplete="email"
          value={f.email}
          onChange={set('email')}
          error={errors.email}
        />
        <IconInput
          icon="cap"
          label="NIM"
          inputMode="numeric"
          value={f.nim}
          onChange={set('nim')}
          error={errors.nim}
        />
        <IconInput
          icon="lock"
          label="Password"
          reveal
          autoComplete="new-password"
          value={f.password}
          onChange={set('password')}
          error={errors.password}
        />
        <IconInput
          icon="lock"
          label="Konfirmasi Password"
          reveal
          autoComplete="new-password"
          value={f.confirm}
          onChange={set('confirm')}
          error={errors.confirm}
        />
        <Button type="submit" block disabled={busy}>
          {busy ? 'Memproses…' : 'Daftar Sekarang'}
        </Button>
      </form>
      <p className="auth__foot auth__foot--plain">
        Sudah punya akun?{' '}
        <Link to="/masuk" className="link-strong">
          Masuk di sini
        </Link>
      </p>
    </AuthLayout>
  );
}

/* ---------------- Onboarding ---------------- */
const FEATURES: { icon: IconName; label: string; title: string; text: string }[] = [
  {
    icon: 'bell',
    label: 'Pengingat Tenggat',
    title: 'Atur Tugas Lebih Mudah',
    text: 'Catat, kelola, dan pantau semua tugas kuliahmu',
  },
  {
    icon: 'star',
    label: 'Prioritas Tugas',
    title: 'Tahu Mana yang Dulu',
    text: 'Tugas paling dekat tenggatnya selalu muncul di paling atas',
  },
  {
    icon: 'calendar',
    label: 'Kalender Akademik',
    title: 'Semua Jadwal Terlihat',
    text: 'Lihat tenggat sebulan penuh dan rencanakan minggumu',
  },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { update } = useSettings();
  const [i, setI] = useState(0);
  const slide = FEATURES[i];
  const start = () => {
    update({ onboarded: true });
    navigate('/masuk', { replace: true });
  };
  return (
    <div className="onboard">
      <div className="onboard__card">
        <OnboardIllustration />
        <h1 className="onboard__title" key={i}>
          {slide.title}
        </h1>
        <p className="onboard__text">{slide.text}</p>
        <ul className="feature-list">
          {FEATURES.map((f, idx) => (
            <li key={f.label} className={idx === i ? 'is-active' : ''}>
              <button type="button" onClick={() => setI(idx)} aria-current={idx === i}>
                <span className="feature-list__icon">
                  <Icon name={f.icon} size={20} />
                </span>
                {f.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="dots" role="tablist" aria-label="Halaman pengenalan">
          {FEATURES.map((f, idx) => (
            <button
              key={f.label}
              type="button"
              role="tab"
              aria-selected={idx === i}
              aria-label={`Halaman ${idx + 1}`}
              className={idx === i ? 'is-active' : ''}
              onClick={() => setI(idx)}
            />
          ))}
        </div>
        <Button block onClick={start}>
          Mulai Sekarang
        </Button>
      </div>
    </div>
  );
}
