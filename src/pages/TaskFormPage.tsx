import { useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Button, DeadlineBadge, Field, PageHeader, Segmented } from '../components/ui';
import { DEFAULT_COURSES, useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import {
  ALLOWED_EXT,
  MAX_FILE_SIZE,
  deleteFile,
  formatSize,
  saveFile,
} from '../lib/files';
import type { Attachment, TaskType } from '../lib/types';
import { formatDateLong, todayString } from '../utils/deadline';
import { NotFoundPage } from './NotFoundPage';

const OTHER = '__lainnya__';

export function TaskFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { tasks, getTask, addTask, updateTask } = useTasks();
  const { show } = useToast();
  const navigate = useNavigate();
  const editing = id ? getTask(id) : undefined;
  const dateRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const courses = useMemo(() => {
    const set = new Set(DEFAULT_COURSES);
    tasks.forEach((t) => t.course && set.add(t.course));
    return [...set].sort((a, b) => a.localeCompare(b, 'id'));
  }, [tasks]);

  const [title, setTitle] = useState(editing?.title ?? '');
  const [course, setCourse] = useState(editing?.course ?? '');
  const [customCourse, setCustomCourse] = useState('');
  const [type, setType] = useState<TaskType>(editing?.type ?? 'individu');
  const [dueDate, setDueDate] = useState(
    editing?.dueDate ?? params.get('tanggal') ?? todayString(),
  );
  const [notes, setNotes] = useState(editing?.notes ?? '');
  const [existing, setExisting] = useState<Attachment | undefined>(editing?.attachment);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<{
    title?: string;
    dueDate?: string;
    course?: string;
  }>({});
  const [saving, setSaving] = useState(false);

  if (id && !editing) return <NotFoundPage />;

  const pickFile = (f: File | undefined) => {
    if (!f) return;
    const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
    if (!ALLOWED_EXT.includes(ext))
      return setFileError('Format harus PDF, DOC, DOCX, atau gambar.');
    if (f.size > MAX_FILE_SIZE) return setFileError('Ukuran berkas maksimal 10 MB.');
    setFileError('');
    setFile(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    pickFile(e.dataTransfer.files[0]);
  };

  const finalCourse = course === OTHER ? customCourse.trim() : course;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!title.trim()) next.title = 'Nama tugas wajib diisi';
    if (!dueDate) next.dueDate = 'Tanggal tenggat wajib diisi';
    if (course === OTHER && !customCourse.trim()) next.course = 'Tulis nama mata kuliah';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    let attachment = existing;
    try {
      if (file) {
        const newId = crypto.randomUUID?.() ?? String(Date.now());
        await saveFile(newId, file);
        if (editing?.attachment)
          await deleteFile(editing.attachment.id).catch(() => undefined);
        attachment = { id: newId, name: file.name, size: file.size, mime: file.type };
      } else if (!existing && editing?.attachment) {
        await deleteFile(editing.attachment.id).catch(() => undefined);
      }
    } catch {
      setSaving(false);
      setFileError('Lampiran gagal disimpan. Coba lagi atau hapus lampiran.');
      return;
    }

    const input = {
      title: title.trim(),
      course: finalCourse,
      type,
      dueDate,
      notes: notes.trim(),
      attachment,
    };
    if (editing) {
      updateTask(editing.id, input);
      show('Perubahan disimpan');
      navigate(`/tugas/${editing.id}`, { replace: true });
    } else {
      addTask(input);
      show('Tugas ditambahkan');
      navigate('/', { replace: true });
    }
  };

  const preview = { dueDate, status: 'active' as const };
  const shownFile = file ? { name: file.name, size: file.size } : existing;

  return (
    <section className="page page--narrow">
      <PageHeader
        title={editing ? 'Ubah Tugas' : 'Tambah Tugas'}
        back
        desktopBack
        right={
          <button
            type="button"
            className="icon-btn"
            aria-label="Pilih tanggal"
            onClick={() => dateRef.current?.showPicker?.()}
          >
            <Icon name="calendar" size={22} />
          </button>
        }
      />

      <form className="form glass" onSubmit={submit} noValidate>
        <Field
          label="Nama tugas"
          required
          htmlFor="f-title"
          aside={`${title.length}/100`}
          error={errors.title}
        >
          <input
            id="f-title"
            className="control"
            maxLength={100}
            placeholder="Contoh: Laporan Praktikum"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus={!editing}
          />
        </Field>

        <Field
          label="Mata kuliah"
          htmlFor="f-course"
          aside="Opsional"
          error={errors.course}
        >
          <div className="select">
            <select
              id="f-course"
              className="control"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            >
              <option value="">Pilih mata kuliah</option>
              {courses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              {course && course !== OTHER && !courses.includes(course) && (
                <option value={course}>{course}</option>
              )}
              <option value={OTHER}>+ Mata kuliah lain…</option>
            </select>
            <Icon name="down" size={18} />
          </div>
          {course === OTHER && (
            <input
              className="control control--gap"
              placeholder="Nama mata kuliah"
              aria-label="Nama mata kuliah baru"
              value={customCourse}
              onChange={(e) => setCustomCourse(e.target.value)}
              autoFocus
            />
          )}
        </Field>

        <Field label="Jenis tugas">
          <Segmented
            label="Jenis tugas"
            value={type}
            onChange={setType}
            options={[
              { value: 'individu', label: 'Individu' },
              { value: 'kelompok', label: 'Kelompok' },
            ]}
          />
        </Field>

        <Field
          label="Tanggal tenggat"
          required
          htmlFor="f-date"
          error={errors.dueDate}
          hint={
            dueDate && (
              <span className="hint-row">
                Tampil di Beranda sebagai{' '}
                <DeadlineBadge
                  task={{
                    ...preview,
                    id: '',
                    title: '',
                    course: '',
                    type,
                    notes: '',
                    createdAt: 0,
                  }}
                />
              </span>
            )
          }
        >
          <div
            className="date-field control"
            onClick={() => dateRef.current?.showPicker?.()}
          >
            <span>{dueDate ? formatDateLong(dueDate) : 'Pilih tanggal'}</span>
            <Icon name="calendar" size={19} />
            <input
              id="f-date"
              ref={dateRef}
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Tanggal tenggat"
            />
          </div>
        </Field>

        <Field label="Catatan" htmlFor="f-notes">
          <textarea
            id="f-notes"
            className="control control--area"
            rows={3}
            maxLength={500}
            placeholder="Contoh: dikumpulkan lewat e-belajar"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </Field>

        <Field label="Lampiran" aside="(Opsional)" error={fileError}>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept={ALLOWED_EXT.map((e) => '.' + e).join(',')}
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            className={`dropzone${dragging ? ' is-drag' : ''}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <Icon name="upload" size={20} />
            <strong>Unggah file di sini</strong>
            <small>PDF, DOCX, atau gambar (maks. 10 MB)</small>
          </button>
          {shownFile && (
            <div className="file-row">
              <span className="file-row__icon">
                <Icon name="file" size={18} />
              </span>
              <span className="file-row__name">
                {shownFile.name} <small>• {formatSize(shownFile.size)}</small>
              </span>
              <button
                type="button"
                className="icon-btn"
                aria-label="Hapus lampiran"
                onClick={() => {
                  setFile(null);
                  setExisting(undefined);
                }}
              >
                <Icon name="x" size={16} />
              </button>
            </div>
          )}
        </Field>

        <div className="form__actions">
          <Button type="submit" block disabled={saving}>
            {saving ? 'Menyimpan…' : editing ? 'Simpan Perubahan' : 'Simpan Tugas'}
          </Button>
        </div>
      </form>
    </section>
  );
}
