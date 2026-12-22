import type { Flight, RawFlight } from './types';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const CURRENCY_CODES: Record<string, string> = {
  'indian rupees': 'INR',
  'us dollars': 'USD',
  'united states dollars': 'USD',
  euros: 'EUR',
  'british pounds': 'GBP',
  'canadian dollars': 'CAD',
  'australian dollars': 'AUD',
  'singapore dollars': 'SGD',
  'japanese yen': 'JPY',
  'uae dirhams': 'AED',
  'united arab emirates dirhams': 'AED',
  'swiss francs': 'CHF',
  '₹': 'INR',
  '€': 'EUR',
  '£': 'GBP',
  '¥': 'JPY',
  $: 'USD',
};

/** "Friday, January 9" -> "2027-01-09". The page shows no year, so pick the next upcoming one. */
export function parseDateLabel(label: string | null, now = new Date()): string | null {
  if (!label) return null;
  const m = label.match(/([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2})\b/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  const day = parseInt(m[2], 10);
  if (month < 0 || day < 1 || day > 31) return null;

  let year = now.getFullYear();
  const candidate = new Date(year, month, day);
  const twoDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2);
  if (candidate < twoDaysAgo) year += 1;
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function durationToMin(text: string | null): number | null {
  if (!text) return null;
  const h = text.match(/(\d+)\s*hr/i);
  const m = text.match(/(\d+)\s*min/i);
  if (!h && !m) return null;
  return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0);
}

export function timeToMin(text: string | null): number | null {
  if (!text) return null;
  const m = text.match(/(\d{1,2}):(\d{2})\s?([AP])M/i);
  if (!m) return null;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === 'P') h += 12;
  return h * 60 + parseInt(m[2], 10);
}

export function currencyToCode(currency: string | null): string | null {
  if (!currency) return null;
  const key = currency.trim().toLowerCase();
  if (CURRENCY_CODES[key]) return CURRENCY_CODES[key];
  if (/^[A-Z]{3}$/.test(currency.trim())) return currency.trim();
  return null;
}

export function enrich(raw: RawFlight[], tab: { id: number; title: string }): Flight[] {
  return raw.map((f, i) => ({
    ...f,
    id: `${tab.id}-${i}`,
    tabId: tab.id,
    tabTitle: tab.title,
    dateISO: parseDateLabel(f.date),
    currencyCode: currencyToCode(f.currency),
    durationMin: durationToMin(f.duration),
    departMin: timeToMin(f.departs),
  }));
}
