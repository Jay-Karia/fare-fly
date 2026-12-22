import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { browser } from 'wxt/browser';
import { download, stamp, toCSV, toJSON } from '@/utils/export';
import { buildUrl, DEFAULT_PLAN, validatePlan, type Plan } from '@/utils/planner';
import { applyFilters, cheapestByDate, NO_FILTERS, sortFlights, type FilterState, type Sort, type SortKey } from '@/utils/query';
import { focusTab, openTabs, scanFlightTabs } from '@/utils/scan';
import { lastScanItem, planItem, settingsItem } from '@/utils/storage';
import { DEFAULT_SETTINGS } from '@/utils/types';
import { DateSummary } from './DateSummary';
import { Filters } from './Filters';
import { Planner } from './Planner';
import { ResultsTable } from './ResultsTable';
import { useStorageItem } from './useStorageItem';

export function ScannerApp() {
  const [settings, , settingsReady] = useStorageItem(settingsItem, DEFAULT_SETTINGS);
  const [scan, saveScan] = useStorageItem(lastScanItem, null);
  const [storedPlan, savePlan, planReady] = useStorageItem(planItem, DEFAULT_PLAN);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>({ key: 'price', dir: 'asc' });

  /** Open one tab per departure date, scan them, optionally close the ones that worked. */
  const runPlan = useCallback(
    async (plan: Plan) => {
      const { errors, dates } = validatePlan(plan, settings.maxPlannedTabs);
      if (errors.length > 0) {
        setError(errors[0]);
        return;
      }
      setBusy(true);
      setError(null);
      try {
        await savePlan(plan);
        const ids = await openTabs(dates.map((d) => buildUrl(plan, d)));
        const result = await scanFlightTabs(
          // a freshly opened tab needs longer to produce results than one already on screen
          { ...settings, readySeconds: Math.max(settings.readySeconds, 15) },
          ids,
        );
        await saveScan(result);
        if (plan.closeAfter) {
          const worked = result.tabs.filter((t) => t.status === 'ok').map((t) => t.tabId);
          if (worked.length > 0) await browser.tabs.remove(worked);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    },
    [settings, savePlan, saveScan],
  );

  // The popup saves the trip and opens this page as results.html?run=1. Run it once, then drop
  // the flag so a browser refresh just shows the saved results instead of opening tabs again.
  const autoRan = useRef(false);
  useEffect(() => {
    if (!settingsReady || !planReady || autoRan.current) return;
    if (new URLSearchParams(location.search).get('run') === '1') {
      autoRan.current = true;
      history.replaceState(null, '', location.pathname);
      void runPlan(storedPlan);
    }
  }, [settingsReady, planReady, storedPlan, runPlan]);

  const flights = scan?.flights ?? [];
  const visible = useMemo(() => sortFlights(applyFilters(flights, filters), sort), [flights, filters, sort]);
  const summary = useMemo(() => cheapestByDate(applyFilters(flights, { ...filters, date: '' })), [flights, filters]);
  const airlines = useMemo(
    () => [...new Set(flights.map((f) => f.airline).filter((a): a is string => !!a))].sort(),
    [flights],
  );
  const cheapest = useMemo(() => {
    const prices = visible.map((f) => f.price).filter((p): p is number => p != null);
    return prices.length ? Math.min(...prices) : null;
  }, [visible]);
  const currencies = useMemo(
    () => new Set(flights.map((f) => f.currencyCode ?? f.currency).filter(Boolean)),
    [flights],
  );

  const toggleSort = (key: SortKey) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2000);
  };

  const copy = async (text: string, msg: string) => {
    await navigator.clipboard.writeText(text);
    flash(msg);
  };

  return (
    <div className="app page">
      <header>
        <h1>Fare Scan results</h1>
        <button className="icon" onClick={() => void browser.runtime.openOptionsPage()} title="Settings">
          ⚙
        </button>
      </header>

      <Planner
        stored={storedPlan}
        storedReady={planReady}
        maxTabs={settings.maxPlannedTabs}
        busy={busy}
        onRun={(p) => void runPlan(p)}
      />

      {error && <p className="banner error">{error}</p>}
      {notice && <p className="banner ok">{notice}</p>}
      {busy && <p className="banner warn">Opening and reading tabs. They may come to the front for a moment, please leave them be.</p>}

      {!scan && !busy && (
        <p className="empty">
          No results yet. Enter your route and departure dates above and press <b>Open tabs &amp; scan</b>.
        </p>
      )}

      {scan && (
        <>
          <p className="meta">
            {scan.tabs.length} tab{scan.tabs.length === 1 ? '' : 's'} · {flights.length} flights · scanned{' '}
            {new Date(scan.scannedAt).toLocaleTimeString()}
          </p>

          {currencies.size > 1 && (
            <p className="banner warn">Tabs use different currencies ({[...currencies].join(', ')}). Prices are not converted.</p>
          )}

          <details className="tabs">
            <summary>Tab status</summary>
            <ul>
              {scan.tabs.map((t) => (
                <li key={t.tabId}>
                  <button className="link" onClick={() => void focusTab(t.tabId)}>
                    {t.title}
                  </button>
                  <span className={`status ${t.status}`}>
                    {t.status === 'ok' && `${t.count} flights${t.lists.length ? ` · ${t.lists.join(' + ')}` : ''}`}
                    {t.status === 'empty' && 'no flights found'}
                    {t.status === 'error' && (t.error ?? 'error')}
                  </span>
                </li>
              ))}
            </ul>
            <button
              className="link"
              onClick={() => void copy(JSON.stringify(scan.tabs, null, 2), 'Diagnostics copied')}
            >
              Copy diagnostics
            </button>
          </details>

          {flights.length > 0 && (
            <>
              <DateSummary rows={summary} selected={filters.date} onSelect={(date) => setFilters({ ...filters, date })} />
              <Filters value={filters} airlines={airlines} onChange={setFilters} />
              <ResultsTable flights={visible} sort={sort} onSort={toggleSort} cheapest={cheapest} />
              <footer>
                <span className="muted">{visible.length} shown</span>
                <div className="header-actions">
                  <button onClick={() => download(`flights-${stamp()}.csv`, toCSV(visible), 'text/csv')}>CSV</button>
                  <button onClick={() => download(`flights-${stamp()}.json`, toJSON(visible), 'application/json')}>
                    JSON
                  </button>
                  <button onClick={() => void copy(toCSV(visible), 'Copied as CSV')}>Copy</button>
                </div>
              </footer>
            </>
          )}
        </>
      )}
    </div>
  );
}
