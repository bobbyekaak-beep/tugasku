import { makeSamplePdf } from './pdf';

describe('makeSamplePdf', () => {
  it('menghasilkan berkas PDF yang valid secara struktur', async () => {
    const text = await makeSamplePdf('Judul', ['baris 1']).text();
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
    expect(text).toContain('(Judul) Tj');
  });
});
