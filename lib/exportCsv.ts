export function toCsv(rows: any[], headers?: string[]) {
  if (!rows || rows.length === 0) return '';
  const keys = headers || Object.keys(rows[0]);
  const lines = [keys.join(',')];
  for (const r of rows) {
    const vals = keys.map((k) => {
      const v = r[k] ?? '';
      return `"${String(v).replace(/"/g, '""')}"`;
    });
    lines.push(vals.join(','));
  }
  return lines.join('\n');
}
