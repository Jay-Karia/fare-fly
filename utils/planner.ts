/** Pure helpers (no browser APIs) so they can be unit-tested in Node. */

export interface Plan {
  /** Airport code or city, e.g. "MAA" or "Chennai" */
  from: string;
  to: string;
  /** First departure date, YYYY-MM-DD */
  startDate: string;
  /** Last departure date, YYYY-MM-DD */
  endDate: string;
  /** Empty = one way. A number = return that many days after each departure. */
  stayDays: string;
  /** Optional 3-letter currency, e.g. "INR". Stops currencies mixing across tabs. */
  currency: string;
  /** Close the tabs that scanned fine once results are saved */
  closeAfter: boolean;
}

export const DEFAULT_PLAN: Plan = {
  from: '',
  to: '',
  startDate: '',
  endDate: '',
  stayDays: '',
  currency: '',
  closeAfter: false,
};

const DAY = 86_400_000;
const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** True for real calendar dates only ("2027-02-31" is rejected). */
export function isIsoDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toTime(s)) && toIso(toTime(s)) === s;
}

export function addDays(iso: string, n: number): string {
  return toIso(toTime(iso) + n * DAY);
}

/** Every date from start to end, inclusive. Empty if either end is invalid or reversed. */
export function datesInRange(start: string, end: string): string[] {
  if (!isIsoDate(start) || !isIsoDate(end) || toTime(end) < toTime(start)) return [];
  const out: string[] = [];
  for (let t = toTime(start); t <= toTime(end); t += DAY) out.push(toIso(t));
  return out;
}

export function stayOf(plan: Plan): number | null {
  const n = parseInt(plan.stayDays, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function validatePlan(plan: Plan, maxTabs: number): { errors: string[]; dates: string[] } {
  const errors: string[] = [];
  if (!plan.from.trim()) errors.push('Enter where you are flying from.');
  if (!plan.to.trim()) errors.push('Enter where you are flying to.');
  if (plan.from.trim() && plan.from.trim().toLowerCase() === plan.to.trim().toLowerCase()) {
    errors.push('From and To are the same.');
  }
  if (!isIsoDate(plan.startDate) || !isIsoDate(plan.endDate)) {
    errors.push('Pick a first and last departure date.');
  } else if (toTime(plan.endDate) < toTime(plan.startDate)) {
    errors.push('The last date is before the first date.');
  }
  if (plan.stayDays.trim() !== '' && (stayOf(plan) == null || stayOf(plan)! > 90)) {
    errors.push('Return-after must be a number of days between 1 and 90, or empty for one way.');
  }
  if (plan.currency.trim() !== '' && !/^[A-Za-z]{3}$/.test(plan.currency.trim())) {
    errors.push('Currency must be a 3-letter code such as INR.');
  }

  let dates: string[] = [];
  if (errors.length === 0) {
    const count = (toTime(plan.endDate) - toTime(plan.startDate)) / DAY + 1;
    if (count > maxTabs) {
      errors.push(`That range is ${count} dates, over your limit of ${maxTabs} tabs (change it in Settings).`);
    } else {
      dates = datesInRange(plan.startDate, plan.endDate);
    }
  }
  return { errors, dates };
}

/**
 * Google Flights understands a plain-language query in `q`, so no encoded itinerary is needed.
 * Google may redirect to its own long URL after loading; that is fine.
 */
export function buildUrl(plan: Plan, date: string): string {
  const from = plan.from.trim();
  const to = plan.to.trim();
  const stay = stayOf(plan);
  const q =
    stay != null
      ? `Round trip flights from ${from} to ${to} on ${date} returning ${addDays(date, stay)}`
      : `One way flights from ${from} to ${to} on ${date}`;
  const params = new URLSearchParams({ q, hl: 'en' });
  if (plan.currency.trim()) params.set('curr', plan.currency.trim().toUpperCase());
  return `https://www.google.com/travel/flights?${params.toString()}`;
}
