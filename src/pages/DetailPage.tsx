import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Button, ConfirmDialog, DeadlineBadge, PageHeader } from '../components/ui';
import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import { downloadAttachment, formatSize } from '../lib/files';
import { daysLeft, formatDate } from '../utils/deadline';
import { NotFoundPage } from './NotFoundPage';

export function DetailPage() {
  const { id = '' } = useParams();
  const { getTask, deleteTask, cancelTask, restoreTask, setDone } = useTasks();
  const { show } = useToast();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<'delete' | 'cancel' | null>(null);
  const task = getTask(id);
  if (!task) return <NotFoundPage />;

  const near = task.status === 'active' && daysLeft(task.dueDate) <= 3;
  const att = task.attachment;

  return (
    <section className="page page--narrow">
      <PageHeader title="Detail Tugas" back desktopBack />

      <div className="detail glass">
        <div className="detail__badge">
          {near ? (
            <span className="badge badge--urgent badge--lg">
              <Icon name="clock" size={14} strokeWidth={2.6} />
              Mendekati Tenggat
            </span>
          ) : (
            <span className="detail__badge-wrap">
              <DeadlineBadge task={task} />
            </span>
          )}
        </div>
        <h2 className="detail__title">{task.title}</h2>

        <ul className="info-list">
          <li>
            <Icon name="calendar" size={20} /> {formatDate(task.dueDate)}
          </li>
          {task.course && (
            <li>
              <Icon name="book" size={20} /> {task.course}
            </li>
          )}
          <li>
            <Icon name={task.type === 'kelompok' ? 'users' : 'user'} size={20} />
            {task.type === 'kelompok' ? 'Kelompok' : 'Individu'}
          </li>
        </ul>

        <h3 className="detail__h">Deskripsi</h3>
        <p className="detail__text">
          {task.notes || 'Belum ada catatan untuk tugas ini.'}
        </p>

        <h3 className="detail__h">Lampiran</h3>
        {att ? (
          <div className="attach">
            <span className="file-row__icon file-row__icon--pdf">
              {att.name.split('.').pop()?.slice(0, 4).toUpperCase()}
            </span>
            <span className="attach__name">
              {att.name}
              <small>{formatSize(att.size)}</small>
            </span>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Unduh ${att.name}`}
              onClick={async () => {
                if (!(await downloadAttachment(att.id, att.name)))
                  show('Berkas tidak ditemukan di perangkat ini');
              }}
            >
              <Icon name="download" size={20} />
            </button>
          </div>
        ) : (
          <p className="detail__text">Tidak ada lampiran.</p>
        )}

        <div className="detail__actions">
          <Button
            variant="outline"
            icon="edit"
            onClick={() => navigate(`/tugas/${task.id}/ubah`)}
          >
            Edit
          </Button>
          <Button variant="danger" icon="trash" onClick={() => setDialog('delete')}>
            Hapus
          </Button>
        </div>

        <div className="detail__more">
          {task.status === 'active' && (
            <>
              <button
                type="button"
                className="link-sm"
                onClick={() => {
                  setDone(task.id, true);
                  show('Tugas ditandai selesai');
                  navigate(-1);
                }}
              >
                <Icon name="check" size={15} /> Tandai selesai
              </button>
              <button
                type="button"
                className="link-sm link-sm--muted"
                onClick={() => setDialog('cancel')}
              >
                Batalkan tugas
              </button>
            </>
          )}
          {task.status === 'done' && (
            <button
              type="button"
              className="link-sm"
              onClick={() => {
                setDone(task.id, false);
                show('Tugas diaktifkan lagi');
              }}
            >
              <Icon name="undo" size={15} /> Aktifkan lagi
            </button>
          )}
          {task.status === 'cancelled' && (
            <button
              type="button"
              className="link-sm"
              onClick={() => {
                restoreTask(task.id);
                show('Tugas diaktifkan lagi');
              }}
            >
              <Icon name="undo" size={15} /> Aktifkan lagi
            </button>
          )}
        </div>
      </div>

      {dialog === 'delete' && (
        <ConfirmDialog
          danger
          title="Hapus tugas?"
          message={`"${task.title}" akan dihapus permanen beserta lampirannya.`}
          confirmLabel="Hapus"
          onClose={() => setDialog(null)}
          onConfirm={() => {
            deleteTask(task.id);
            show('Tugas dihapus');
            navigate('/', { replace: true });
          }}
        />
      )}
      {dialog === 'cancel' && (
        <ConfirmDialog
          title="Batalkan tugas?"
          message="Tugas dipindahkan ke Arsip pada tab Dibatalkan. Kamu bisa mengaktifkannya lagi."
          confirmLabel="Batalkan Tugas"
          onClose={() => setDialog(null)}
          onConfirm={() => {
            cancelTask(task.id);
            show('Tugas dibatalkan', {
              label: 'Urungkan',
              run: () => restoreTask(task.id),
            });
            navigate('/', { replace: true });
          }}
        />
      )}
    </section>
  );
}
