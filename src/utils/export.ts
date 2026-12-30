import {BackupPayload, ComputedStats, SavedSession} from '../types/tasbeeh';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportJsonBackup(payload: BackupPayload): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], {type: 'application/json'});
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `tasbeeh-counter-backup-${stamp}.json`);
}

export function parseAndValidateBackup(rawText: string): BackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid backup structure.');
  }

  const obj = parsed as Partial<BackupPayload>;
  if (
    obj.app !== 'Tasbeeh Counter' ||
    typeof obj.schemaVersion !== 'number' ||
    !Number.isFinite(obj.schemaVersion) ||
    obj.schemaVersion < 1
  ) {
    throw new Error('This file is not a valid Tasbeeh Counter backup.');
  }

  if (!obj.counter || typeof obj.counter !== 'object' || Array.isArray(obj.counter)) {
    throw new Error('Backup is missing counter state.');
  }

  if (obj.history !== undefined && !Array.isArray(obj.history)) {
    throw new Error('Backup history field is malformed.');
  }

  if (
    obj.dailyActivity !== undefined &&
    (!obj.dailyActivity || typeof obj.dailyActivity !== 'object' || Array.isArray(obj.dailyActivity))
  ) {
    throw new Error('Backup daily activity data is malformed.');
  }

  return obj as BackupPayload;
}

export function exportStatsCsv(stats: ComputedStats, history: SavedSession[]): void {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines: string[] = [
    'Tasbeeh Counter Statistics Report',
    `Exported,${escape(new Date().toISOString())}`,
    `Total Dhikr Counted,${stats.totalAllTime}`,
    `Today,${stats.todayCount}`,
    `Last 7 Days,${stats.weekTotal}`,
    `Last 30 Days,${stats.monthTotal}`,
    `Completed Sessions,${stats.totalCompletedSessions}`,
    `Current Streak (days),${stats.currentStreak}`,
    '',
    'Dhikr Name,Total Count,Sessions,Share (%)',
    ...stats.dhikrBreakdown.map(
      (b) => `${escape(b.dhikr.name)},${b.count},${b.sessions},${b.share}`
    ),
    '',
    'Session Date,Dhikr Name,Count,Target,Completed',
    ...history.map(
      (h) => `${escape(h.timestamp)},${escape(h.dhikrName)},${h.count},${h.target},${h.completed ? 'Yes' : 'No'}`
    ),
  ];
  const blob = new Blob([lines.join('\n')], {type: 'text/csv;charset=utf-8;'});
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `tasbeeh-statistics-${stamp}.csv`);
}

function pdfEscape(text: string): string {
  // Restrict to safe ASCII printable bytes for built-in Helvetica Type1 font
  const safe = text.replace(/[^\x20-\x7E]/g, '?');
  return safe.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

/**
 * Generates a real, downloadable PDF 1.4 binary document client-side with zero external dependencies
 * and zero popup windows.
 */
export function exportHistoryPdf(stats: ComputedStats, history: SavedSession[]): void {
  const lines: Array<{text: string; size: number; y: number}> = [];
  let y = 760;

  const push = (text: string, size = 11, step = 16) => {
    if (y < 52) return;
    lines.push({text, size, y});
    y -= step;
  };

  push('Tasbeeh Counter - Activity & Statistics Report', 18, 26);
  push(`Generated: ${new Date().toLocaleString()}`, 10, 22);
  push('------------------------------------------------------------------------', 10, 18);
  push(`Total Dhikr Counted: ${stats.totalAllTime.toLocaleString()}`, 12, 18);
  push(`Today: ${stats.todayCount.toLocaleString()}   |   Last 7 Days: ${stats.weekTotal.toLocaleString()}   |   Last 30 Days: ${stats.monthTotal.toLocaleString()}`, 11, 18);
  push(`Completed Sessions: ${stats.totalCompletedSessions}   |   Current Streak: ${stats.currentStreak} day(s)`, 11, 24);

  push('Dhikr Breakdown', 13, 18);
  stats.dhikrBreakdown
    .filter((b) => b.count > 0)
    .slice(0, 12)
    .forEach((b) => {
      push(`- ${b.dhikr.name}: ${b.count.toLocaleString()} (${b.share}%)`, 10, 14);
    });

  if (stats.dhikrBreakdown.every((b) => b.count === 0)) {
    push('- No counts recorded yet.', 10, 14);
  }

  y -= 10;
  push('Recent Saved Sessions', 13, 18);
  history.slice(0, 22).forEach((s) => {
    const parsedDate = new Date(s.timestamp);
    const dateStr = Number.isNaN(parsedDate.getTime()) ? s.timestamp : parsedDate.toLocaleDateString();
    const status = s.completed ? 'Completed' : 'Saved';
    push(`- ${dateStr} | ${s.dhikrName} | ${s.count}/${s.target} (${status})`, 10, 14);
  });

  if (history.length === 0) {
    push('- No saved sessions yet.', 10, 14);
  }

  lines.push({text: '(c) Developed and maintained by GW IMRAN', size: 9, y: 36});

  const streamOps = lines
    .map((l) => `BT /F1 ${l.size} Tf 48 ${l.y} Td (${pdfEscape(l.text)}) Tj ET`)
    .join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${streamOps.length} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

  const blob = new Blob([pdf], {type: 'application/pdf'});
  const stamp = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `tasbeeh-counter-report-${stamp}.pdf`);
}
