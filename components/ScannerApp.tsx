import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Copy01, Download01, Settings01 } from '@untitledui/icons';
import { browser } from 'wxt/browser';
import { download, stamp, toCheapestCSV, toCSV, toJSON } from '@/utils/export';
import { buildUrl, DEFAULT_PLAN, validatePlan, type Plan } from '@/utils/planner';
import { applyFilters, cheapestByDate, NO_FILTERS, sortFlights, type FilterState, type Sort, type SortKey } from '@/utils/query';
import { focusTab, openTabs, scanFlightTabs } from '@/utils/scan';
import { lastScanItem, planItem, settingsItem } from '@/utils/storage';
import { DEFAULT_SETTINGS } from '@/utils/types';
import { DateSummary } from './DateSummary';
import { Filters } from './Filters';
import { Planner } from './Planner';
import { ResultsTable } from './ResultsTable';
import { Alert, Badge, Button, Logo } from './ui';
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
    <div className="dots min-h-screen">
      <div className="mx-auto max-w-6xl px-6 pt-10 pb-20">
        <header className="relative flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-4 text-2xl font-semibold text-gray-700">FareFly</h1>
          <p className="mt-1 text-sm text-gray-500">Compare flights and fares across a range of dates</p>
          <Button
            variant="tertiary"
            icon={Settings01}
            aria-label="Settings"
            className="absolute top-0 right-0"
            onClick={() => void browser.runtime.openOptionsPage()}
          />
        </header>

        <Planner
          stored={storedPlan}
          storedReady={planReady}
          maxTabs={settings.maxPlannedTabs}
          busy={busy}
          onRun={(p) => void runPlan(p)}
        />

        <div className="mt-8 flex flex-col gap-6">
          {error && <Alert tone="error">{error}</Alert>}
          {notice && <Alert tone="success">{notice}</Alert>}
          {busy && (
            <Alert tone="warning">
              Opening and reading tabs. They may come to the front for a moment, please leave them be.
            </Alert>
          )}

          {!scan && !busy && (
            <p className="py-16 text-center text-sm text-gray-500">
              No results yet. Enter your route and departure dates above, then press <b className="text-gray-700">Search</b>.
            </p>
          )}

          {scan && (
            <>
              {currencies.size > 1 && (
                <Alert tone="warning">
                  Tabs use different currencies ({[...currencies].join(', ')}). Prices are not converted.
                </Alert>
              )}

              <DateSummary
                rows={summary}
                selected={filters.date}
                onSelect={(date) => setFilters({ ...filters, date })}
                onDownload={() => download(`farefly-cheapest-by-date-${stamp()}.csv`, toCheapestCSV(summary), 'text/csv')}
              />

              {flights.length > 0 && <Filters value={filters} airlines={airlines} onChange={setFilters} />}

              <section className="overflow-hidden rounded-xl bg-white shadow-xs ring-1 ring-gray-200">
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
                  <div className="flex items-center gap-2">
                    <h2 className="text-md font-semibold text-gray-900">Flights</h2>
                    <Badge tone="brand">
                      {visible.length} of {flights.length}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      · {scan.tabs.length} tab{scan.tabs.length === 1 ? '' : 's'}, scanned{' '}
                      {new Date(scan.scannedAt).toLocaleTimeString()}
                    </span>
                  </div>
                  {flights.length > 0 && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={Download01}
                        onClick={() => download(`farefly-flights-${stamp()}.csv`, toCSV(visible), 'text/csv')}
                      >
                        All flights CSV
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={Download01}
                        onClick={() => download(`farefly-flights-${stamp()}.json`, toJSON(visible), 'application/json')}
                      >
                        JSON
                      </Button>
                      <Button variant="secondary" size="sm" icon={Copy01} onClick={() => void copy(toCSV(visible), 'Copied as CSV')}>
                        Copy
                      </Button>
                    </div>
                  )}
                </div>
                {flights.length > 0 ? (
                  <ResultsTable flights={visible} sort={sort} onSort={toggleSort} cheapest={cheapest} />
                ) : (
                  <p className="border-t border-gray-200 px-4 py-10 text-center text-sm text-gray-500">
                    No flights were found in these tabs. Open the tab status below to see why.
                  </p>
                )}
              </section>

              <details className="group rounded-xl bg-white shadow-xs ring-1 ring-gray-200">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-sm font-semibold text-gray-700 [&::-webkit-details-marker]:hidden">
                  Tab status
                  <ChevronDown className="size-5 text-gray-500 transition group-open:rotate-180" />
                </summary>
                <ul className="divide-y divide-gray-200 border-t border-gray-200">
                  {scan.tabs.map((t) => (
                    <li key={t.tabId} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                      <button
                        className="min-w-0 truncate text-left text-gray-700 hover:text-brand-700"
                        onClick={() => void focusTab(t.tabId)}
                      >
                        {t.title}
                      </button>
                      {t.status === 'ok' && (
                        <Badge tone="success">
                          {t.count} flights{t.lists.length ? ` · ${t.lists.join(' + ')}` : ''}
                        </Badge>
                      )}
                      {t.status === 'empty' && <Badge>No flights found</Badge>}
                      {t.status === 'error' && <Badge tone="error">{t.error ?? 'Error'}</Badge>}
                    </li>
                  ))}
                </ul>
                <div className="border-t border-gray-200 px-4 py-3">
                  <Button
                    variant="link"
                    onClick={() => void copy(JSON.stringify(scan.tabs, null, 2), 'Diagnostics copied')}
                  >
                    Copy diagnostics
                  </Button>
                </div>
              </details>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
