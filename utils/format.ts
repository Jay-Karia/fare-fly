import type { Flight } from './types';

export function fmtPrice(f: Pick<Flight, 'price' | 'currency' | 'currencyCode'>): string {
  if (f.price == null) return '—';
  if (f.currencyCode) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: f.currencyCode,
        maximumFractionDigits: 0,
      }).format(f.price);
    } catch {
      /* fall through to the plain format */
    }
  }
  return `${f.price.toLocaleString()} ${f.currency ?? ''}`.trim();
}

export function fmtDate(f: Pick<Flight, 'dateISO' | 'date'>): string {
  if (f.dateISO) {
    return new Date(`${f.dateISO}T00:00:00`).toLocaleDateString(undefined, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }
  return f.date ?? '—';
}

export function fmtStops(stops: number | null): string {
  if (stops == null) return '—';
  return stops === 0 ? 'Nonstop' : `${stops} stop${stops > 1 ? 's' : ''}`;
}
