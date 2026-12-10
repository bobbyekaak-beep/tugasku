/** Membuat PDF sederhana (satu halaman, teks) untuk berkas lampiran contoh. */
export function makeSamplePdf(title: string, lines: string[]): Blob {
  const esc = (t: string) => t.replace(/[\\()]/g, '\\$&');
  const content = [
    'BT /F1 20 Tf 56 760 Td (' + esc(title) + ') Tj ET',
    ...lines.map(
      (l, i) => 'BT /F1 12 Tf 56 ' + (722 - i * 20) + ' Td (' + esc(l) + ') Tj ET',
    ),
  ].join('\n');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let out = '%PDF-1.4\n';
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(out.length);
    out += i + 1 + ' 0 obj\n' + o + '\nendobj\n';
  });
  const xref = out.length;
  out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
  offsets.forEach((o) => {
    out += String(o).padStart(10, '0') + ' 00000 n \n';
  });
  out +=
    'trailer\n<< /Size ' +
    (objs.length + 1) +
    ' /Root 1 0 R >>\nstartxref\n' +
    xref +
    '\n%%EOF';
  return new Blob([out], { type: 'application/pdf' });
}
