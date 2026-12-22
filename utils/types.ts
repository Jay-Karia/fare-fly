/** One flight row exactly as the page reports it (produced inside the tab). */
export interface RawFlight {
  /** Date as the page shows it, e.g. "Friday, January 9" */
  date: string | null;
  price: number | null;
  /** Currency as captured: "Indian rupees", "₹", "USD"... */
  currency: string | null;
  airline: string | null;
  stops: number | null;
  from: string | null;
  departs: string | null;
  to: string | null;
  arrives: string | null;
  duration: string | null;
  /** Which results tab it came from: "Best", "Cheapest" or "Best, Cheapest" (null if the page has no tabs) */
  listing: string | null;
  /** The label/text the row was parsed from. Useful when a field comes back null. */
  raw: string;
}

/** A flight after the popup has normalised it and tagged it with its tab. */
export interface Flight extends RawFlight {
  id: string;
  tabId: number;
  tabTitle: string;
  dateISO: string | null;
  currencyCode: string | null;
  durationMin: number | null;
  departMin: number | null;
}

export type Strategy = 'aria-label' | 'visible-text' | 'none';

export interface ExtractOptions {
  /** Also read the other results tab ("Cheapest" when "Best" is showing) */
  includeCheapest: boolean;
  expandMore: boolean;
  maxClicks: number;
  waitMs: number;
  readyTimeoutMs: number;
}

export interface ExtractResult {
  flights: RawFlight[];
  strategy: Strategy;
  clicks: number;
  /** Results tabs that were read, e.g. ["Best", "Cheapest"] */
  lists: string[];
  /** A few raw labels, so a failed parse can be debugged without opening DevTools. */
  sample: string[];
}

export interface TabScan {
  tabId: number;
  title: string;
  url: string;
  status: 'ok' | 'empty' | 'error';
  strategy: Strategy;
  clicks: number;
  lists: string[];
  count: number;
  error?: string;
  sample: string[];
}

export interface ScanResult {
  scannedAt: number;
  tabs: TabScan[];
  flights: Flight[];
}

export interface Settings {
  /** Also scan the "Cheapest" tab (and "Best", whichever the page is not showing) */
  includeCheapest: boolean;
  /** Click "View more flights" before reading */
  expandMore: boolean;
  maxClicks: number;
  /** Pause after each expand click (ms) */
  waitMs: number;
  /** Most tabs a planned date range may open at once */
  maxPlannedTabs: number;
  /** How long to wait for results to appear in a tab (seconds) */
  readySeconds: number;
}

export const DEFAULT_SETTINGS: Settings = {
  includeCheapest: true,
  expandMore: true,
  maxClicks: 2,
  waitMs: 1200,
  readySeconds: 8,
  maxPlannedTabs: 31,
};
