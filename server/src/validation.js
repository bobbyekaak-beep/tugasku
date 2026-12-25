// Aturan validasi sesuai 8b/8c. Samakan pesan dengan src/utils/validation.ts di aplikasi
// bila teksnya berbeda (satu sumber kebenaran: pesan di aplikasi).
export const MSG = {
  titleRequired: 'Nama tugas wajib diisi',
  titleTooLong: 'Nama tugas maksimal 80 karakter',
  dueRequired: 'Tanggal tenggat wajib diisi',
  dueInvalid: 'Format tanggal tenggat harus YYYY-MM-DD',
  typeInvalid: 'Jenis tugas harus individu atau kelompok',
  textInvalid: 'Isian harus berupa teks',
  doneInvalid: 'Status selesai harus true atau false',
};

function validDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// partial=false untuk POST (semua isian wajib dicek), partial=true untuk PATCH.
export function validateTask(input, { partial = false } = {}) {
  const fields = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(input, k);

  if (!partial || has('title')) {
    const t = typeof input.title === 'string' ? input.title.trim() : '';
    if (!t) fields.title = MSG.titleRequired;
    else if (t.length > 80) fields.title = MSG.titleTooLong;
  }
  if (!partial || has('dueDate')) {
    if (input.dueDate === undefined || input.dueDate === null || input.dueDate === '')
      fields.dueDate = MSG.dueRequired;
    else if (!validDate(input.dueDate)) fields.dueDate = MSG.dueInvalid;
  }
  if (has('type') && !['individu', 'kelompok'].includes(input.type))
    fields.type = MSG.typeInvalid;
  for (const k of ['course', 'notes'])
    if (has(k) && typeof input[k] !== 'string') fields[k] = MSG.textInvalid;
  if (has('done') && typeof input.done !== 'boolean') fields.done = MSG.doneInvalid;
  if (has('cancelled') && typeof input.cancelled !== 'boolean') {
    fields.cancelled = 'Status pembatalan harus true atau false';
  }
  if (has('closedAt') && typeof input.closedAt !== 'string') {
    fields.closedAt = MSG.textInvalid;
  }

  return fields;
}

export function normalize(input) {
  return {
    title: String(input.title ?? '').trim(),
    course: typeof input.course === 'string' ? input.course : '',
    type: input.type === 'kelompok' ? 'kelompok' : 'individu',
    dueDate: input.dueDate,
    notes: typeof input.notes === 'string' ? input.notes : '',
  };
}
