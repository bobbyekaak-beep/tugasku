import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Task } from '../lib/types';
import { daysLeft, formatDate, getDeadlineStatus } from '../utils/deadline';
import { Icon, type IconName } from './Icon';

/* ---------- Button ---------- */
type Variant = 'primary' | 'outline' | 'danger' | 'glass' | 'ghost';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  block?: boolean;
  icon?: IconName;
}

export function Button({
  variant = 'primary',
  block,
  icon,
  className = '',
  children,
  ...rest
}: BtnProps) {
  return (
    <button
      type="button"
      className={`btn btn--${variant}${block ? ' btn--block' : ''} ${className}`}
      {...rest}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

export function LinkButton({
  to,
  variant = 'primary',
  block,
  icon,
  children,
  className = '',
}: {
  to: string;
  variant?: Variant;
  block?: boolean;
  icon?: IconName;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`btn btn--${variant}${block ? ' btn--block' : ''} ${className}`}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}

/* ---------- Input dengan ikon (layar masuk/daftar) ---------- */
interface IconInputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon: IconName;
  label: string;
  error?: string;
  reveal?: boolean;
}

export function IconInput({
  icon,
  label,
  error,
  reveal,
  type = 'text',
  ...rest
}: IconInputProps) {
  const [show, setShow] = useState(false);
  const errId = useId();
  return (
    <div className="icon-input">
      <div className={`input-wrap${error ? ' has-error' : ''}`}>
        <Icon name={icon} size={19} className="input-wrap__icon" />
        <input
          aria-label={label}
          placeholder={label}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          type={reveal ? (show ? 'text' : 'password') : type}
          {...rest}
        />
        {reveal && (
          <button
            type="button"
            className="input-wrap__btn"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            <Icon name={show ? 'eye' : 'eyeOff'} size={19} />
          </button>
        )}
      </div>
      {error && (
        <p className="field-error" id={errId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- Field berlabel (form tugas) ---------- */
export function Field({
  label,
  hint,
  required,
  aside,
  error,
  htmlFor,
  children,
}: {
  label: string;
  hint?: ReactNode;
  required?: boolean;
  aside?: ReactNode;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <div className="field__top">
        <label htmlFor={htmlFor} className="field__label">
          {label}
          {required && <span className="field__req"> *</span>}
        </label>
        {aside && <span className="field__aside">{aside}</span>}
      </div>
      {children}
      {hint && <div className="field__hint">{hint}</div>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- Switch ---------- */
export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch${checked ? ' is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

/* ---------- Segmented ---------- */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string; icon?: IconName }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? 'is-active' : ''}
          onClick={() => onChange(o.value)}
        >
          {value === o.value && <Icon name="check" size={16} strokeWidth={2.6} />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Modal ---------- */
export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const first = ref.current?.querySelector<HTMLElement>('input, button.btn');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="modal glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={ref}
      >
        <div className="modal__head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup">
            <Icon name="x" size={20} />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  danger,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="modal__text">{message}</p>
    </Modal>
  );
}

/* ---------- Badge tenggat ---------- */
export function DeadlineBadge({ task }: { task: Task }) {
  if (task.status === 'cancelled') {
    return <span className="badge badge--cancelled">Dibatalkan</span>;
  }
  const { label, tone } = getDeadlineStatus(task.dueDate, task.status === 'done');
  const icon: IconName | null =
    tone === 'done'
      ? 'check'
      : tone === 'late' || tone === 'urgent'
        ? 'clock'
        : tone === 'soon'
          ? 'clock'
          : null;
  return (
    <span className={`badge badge--${tone}`}>
      {icon && <Icon name={icon} size={12} strokeWidth={2.6} />}
      {label}
    </span>
  );
}

export function DateChip({ date }: { date: string }) {
  return (
    <span className="date-chip">
      <Icon name="calendar" size={13} />
      {formatDate(date)}
    </span>
  );
}

/* ---------- Kartu tugas ---------- */
export function accentTone(task: Task): 'late' | 'urgent' | 'soon' | 'normal' {
  const d = daysLeft(task.dueDate);
  if (d < 0) return 'late';
  if (d <= 3) return 'urgent';
  if (d <= 7) return 'soon';
  return 'normal';
}

export function TaskCard({
  task,
  accent,
  onToggle,
  showCaption = true,
}: {
  task: Task;
  accent?: boolean;
  onToggle?: (task: Task) => void;
  showCaption?: boolean;
}) {
  const [leaving, setLeaving] = useState(false);
  const done = task.status === 'done';

  const toggle = () => {
    if (!onToggle) return;
    if (done) {
      onToggle(task);
      return;
    }
    setLeaving(true);
    window.setTimeout(() => onToggle(task), 320);
  };

  return (
    <article
      className={`task glass${accent ? ` task--accent task--${accentTone(task)}` : ''}${leaving ? ' is-leaving' : ''}`}
    >
      <button
        type="button"
        className={`check${done || leaving ? ' is-checked' : ''}`}
        aria-label={
          done ? `Batalkan selesai: ${task.title}` : `Tandai selesai: ${task.title}`
        }
        aria-pressed={done}
        onClick={toggle}
      >
        <Icon name="check" size={15} strokeWidth={3} />
      </button>
      <Link
        to={`/tugas/${task.id}`}
        className="task__main"
        onClick={(e) => leaving && e.preventDefault()}
      >
        <span className="task__body">
          {showCaption && (
            <span className="task__caption">
              {task.type === 'kelompok' ? 'Tugas kelompok' : 'Tugas individu'}
            </span>
          )}
          <span className="task__title">{task.title}</span>
          <span className="task__meta">
            <DeadlineBadge task={task} />
            <DateChip date={task.dueDate} />
          </span>
        </span>
        <Icon name="right" size={20} className="task__chev" />
      </Link>
    </article>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: IconName;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty glass">
      <span className="empty__icon">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function SectionHead({
  title,
  sub,
  to,
  linkLabel = 'Lihat Semua',
}: {
  title: string;
  sub?: string;
  to?: string;
  linkLabel?: string;
}) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {to && (
        <Link to={to} className="link-sm">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  back,
  right,
  desktopBack,
}: {
  title: string;
  back?: string | true;
  right?: ReactNode;
  /** tampilkan tombol kembali juga di layar lebar */
  desktopBack?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <header className="page-head">
      {back && (
        <button
          type="button"
          className={`icon-btn page-head__back${desktopBack ? '' : ' mobile-only'}`}
          aria-label="Kembali"
          onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
        >
          <Icon name="back" size={22} />
        </button>
      )}
      <h1>{title}</h1>
      <div className="page-head__right">{right}</div>
    </header>
  );
}
