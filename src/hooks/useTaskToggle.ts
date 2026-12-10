import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import type { Task } from '../lib/types';

export function useTaskToggle() {
  const { setDone } = useTasks();
  const { show } = useToast();
  return (task: Task) => {
    const done = task.status === 'done';
    setDone(task.id, !done);
    if (!done)
      show(`"${task.title}" ditandai selesai`, {
        label: 'Urungkan',
        run: () => setDone(task.id, false),
      });
  };
}
