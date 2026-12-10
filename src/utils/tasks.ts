import type { Task } from '../lib/types';
import { daysLeft } from './deadline';

export const byDue = (a: Task, b: Task) =>
  a.dueDate.localeCompare(b.dueDate) || a.createdAt - b.createdAt;

/** Tugas dengan tenggat 3 hari lagi atau kurang (termasuk yang terlambat). */
export const isPriority = (t: Task) => daysLeft(t.dueDate) <= 3;
