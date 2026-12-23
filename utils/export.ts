import type { Flight } from './types';

const COLUMNS: Array<[string, (f: Flight) => string | number | null]> = [
  ['date', (f) => f.dateISO ?? f.date],
  ['airline', (f) => f.airline],
  ['from', (f) => f.from],
  ['departs', (f) => f.departs],
  ['to', (f) => f.to],
  ['arrives', (f) => f.arrives],
  ['duration', (f) => f.duration],
  ['list', (f) => f.listing],
  ['stops', (f) => f.stops],
  ['price', (f) => f.price],
  ['currency', (f) => f.currencyCode ?? f.currency],
  ['tab', (f) => f.tabTitle],
];

const cell = (v: string | number | null): string => {
  if (v == null) return '';
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCSV(flights: Flight[]): string {
  const head = COLUMNS.map(([name]) => name).join(',');
  const rows = flights.map((f) => COLUMNS.map(([, get]) => cell(get(f))).join(','));
  return [head, ...rows].join('\n');
}

export function toJSON(flights: Flight[]): string {
  return JSON.stringify(flights, null, 2);
}

export function download(filename: string, content: string, mime: string): void {
  // The BOM makes Excel read non-ASCII airport names correctly.
  const body = mime.includes('csv') ? `\ufeff${content}` : content;
  const url = URL.createObjectURL(new Blob([body], { type: `${mime};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');

/** Two columns only: the departure date and the cheapest fare found for it. */
export function toCheapestCSV(rows: Array<{ key: string; best: Flight }>): string {
  const lines = rows.map(({ key, best }) => `${cell(best.dateISO ?? key)},${best.price ?? ''}`);
  return ['date,cheapest_price', ...lines].join('\n');
}
