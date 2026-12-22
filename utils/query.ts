import type { Flight } from './types';

export interface FilterState {
  maxPrice: string;
  maxStops: 'any' | '0' | '1' | '2';
  airline: string;
  /** dateKey of a day, or '' for all */
  date: string;
}

export const NO_FILTERS: FilterState = { maxPrice: '', maxStops: 'any', airline: '', date: '' };

export type SortKey = 'price' | 'date' | 'departs' | 'duration' | 'stops';
export interface Sort {
  key: SortKey;
  dir: 'asc' | 'desc';
}

export const dateKey = (f: Flight): string => f.dateISO ?? f.date ?? 'Unknown date';

export function applyFilters(flights: Flight[], f: FilterState): Flight[] {
  const max = f.maxPrice.trim() === '' ? null : Number(f.maxPrice);
  const airline = f.airline.trim().toLowerCase();
  return flights.filter((x) => {
    if (max != null && !Number.isNaN(max) && (x.price == null || x.price > max)) return false;
    if (f.maxStops !== 'any' && (x.stops == null || x.stops > Number(f.maxStops))) return false;
    if (airline && !(x.airline ?? '').toLowerCase().includes(airline)) return false;
    if (f.date && dateKey(x) !== f.date) return false;
    return true;
  });
}

const sortValue = (f: Flight, key: SortKey): number | string | null => {
  switch (key) {
    case 'price':
      return f.price;
    case 'stops':
      return f.stops;
    case 'duration':
      return f.durationMin;
    case 'departs':
      return f.departMin;
    case 'date':
      return f.dateISO;
  }
};

export function sortFlights(flights: Flight[], sort: Sort): Flight[] {
  const dir = sort.dir === 'asc' ? 1 : -1;
  return [...flights].sort((a, b) => {
    const av = sortValue(a, sort.key);
    const bv = sortValue(b, sort.key);
    // rows missing the value always sink to the bottom
    if (av == null && bv == null) return 0;
    if (av == null) return 1;
    if (bv == null) return -1;
    const cmp = av < bv ? -1 : av > bv ? 1 : 0;
    if (cmp !== 0) return cmp * dir;
    // tie-break: date, then departure time
    return (a.dateISO ?? '').localeCompare(b.dateISO ?? '') || (a.departMin ?? 0) - (b.departMin ?? 0);
  });
}

/** Cheapest flight for each day, in date order. */
export function cheapestByDate(flights: Flight[]): Array<{ key: string; best: Flight; count: number }> {
  const map = new Map<string, { best: Flight; count: number }>();
  for (const f of flights) {
    if (f.price == null) continue;
    const k = dateKey(f);
    const cur = map.get(k);
    if (!cur) map.set(k, { best: f, count: 1 });
    else {
      cur.count++;
      if (f.price < (cur.best.price ?? Infinity)) cur.best = f;
    }
  }
  return [...map.entries()]
    .map(([key, v]) => ({ key, ...v }))
    .sort((a, b) => (a.best.dateISO ?? a.key).localeCompare(b.best.dateISO ?? b.key));
}
