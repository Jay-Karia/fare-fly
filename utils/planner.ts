/** Pure helpers (no browser APIs) so they can be unit-tested in Node. */

export interface Plan {
  /** Airport code or city, e.g. "MAA" or "Chennai" */
  from: string;
  to: string;
  /** First departure date, YYYY-MM-DD */
  startDate: string;
  /** Last departure date, YYYY-MM-DD */
  endDate: string;
  /** Close the tabs that scanned fine once results are saved */
  closeAfter: boolean;
}

export const DEFAULT_PLAN: Plan = {
  from: '',
  to: '',
  startDate: '',
  endDate: '',
  closeAfter: false,
};

const DAY = 86_400_000;
const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** True for real calendar dates only ("2027-02-31" is rejected). */
export function isIsoDate(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toTime(s)) && toIso(toTime(s)) === s;
}

/** Every date from start to end, inclusive. Empty if either end is invalid or reversed. */
export function datesInRange(start: string, end: string): string[] {
  if (!isIsoDate(start) || !isIsoDate(end) || toTime(end) < toTime(start)) return [];
  const out: string[] = [];
  for (let t = toTime(start); t <= toTime(end); t += DAY) out.push(toIso(t));
  return out;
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
  const q = `One way flights from ${plan.from.trim()} to ${plan.to.trim()} on ${date}`;
  return `https://www.google.com/travel/flights?${new URLSearchParams({ q, hl: 'en' }).toString()}`;
}
