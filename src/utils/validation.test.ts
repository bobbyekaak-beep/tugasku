import { TITLE_MAX, validateTask } from './validation';

const VALID_DATE = '2026-11-22';

describe('validateTask', () => {
  it('nama kosong atau hanya spasi ditolak dengan pesan wajib diisi', () => {
    expect(validateTask({ title: '', dueDate: VALID_DATE }).title).toBe(
      'Nama tugas wajib diisi',
    );
    expect(validateTask({ title: '   ', dueDate: VALID_DATE }).title).toBe(
      'Nama tugas wajib diisi',
    );
  });

  it('nama tepat 80 karakter diterima, 81 karakter ditolak', () => {
    expect(TITLE_MAX).toBe(80);
    expect(validateTask({ title: 'a'.repeat(80), dueDate: VALID_DATE })).toEqual({});
    expect(validateTask({ title: 'a'.repeat(81), dueDate: VALID_DATE }).title).toBe(
      'Nama tugas maksimal 80 karakter',
    );
  });

  it('spasi di awal dan akhir nama tidak dihitung ke batas 80 karakter', () => {
    const title = `  ${'a'.repeat(80)}  `;
    expect(validateTask({ title, dueDate: VALID_DATE })).toEqual({});
  });

  it('tenggat kosong ditolak, isian lengkap tidak menghasilkan kesalahan', () => {
    expect(validateTask({ title: 'Laporan', dueDate: '' }).dueDate).toBe(
      'Tanggal tenggat wajib diisi',
    );
    expect(validateTask({ title: 'Laporan', dueDate: VALID_DATE })).toEqual({});
  });
});
