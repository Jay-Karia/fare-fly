import { browser, type Browser } from 'wxt/browser';
import { extractFlights } from './extract';
import { enrich } from './normalize';
import type { ExtractOptions, Flight, ScanResult, Settings, TabScan } from './types';

type Tab = Browser.tabs.Tab;

/** Discarded or still-loading tabs have nothing to read yet, so wait for them. */
async function ensureLoaded(tab: Tab): Promise<void> {
  const id = tab.id!;
  if (tab.discarded) {
    await browser.tabs.reload(id);
  } else if (tab.status === 'complete') {
    return;
  }

  await new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      browser.tabs.onUpdated.removeListener(listener);
      resolve();
    };
    const listener = (updatedId: number, info: { status?: string }) => {
      if (updatedId === id && info.status === 'complete') finish();
    };
    const timer = setTimeout(finish, 25_000);
    browser.tabs.onUpdated.addListener(listener);
    // it may have finished between the lookup above and the listener being attached
    if (!tab.discarded) void browser.tabs.get(id).then((t) => t.status === 'complete' && finish());
  });
}

async function scanTab(tab: Tab, opts: ExtractOptions): Promise<{ scan: TabScan; flights: Flight[] }> {
  const id = tab.id!;
  const base = { tabId: id, title: tab.title ?? 'Google Flights', url: tab.url ?? '' };
  try {
    await ensureLoaded(tab);
    const [injection] = await browser.scripting.executeScript({
      target: { tabId: id },
      func: extractFlights,
      args: [opts],
    });
    const result = injection?.result;
    if (!result) throw new Error('The page returned nothing');

    const flights = enrich(result.flights, { id, title: base.title });
    return {
      scan: {
        ...base,
        status: flights.length > 0 ? 'ok' : 'empty',
        strategy: result.strategy,
        clicks: result.clicks,
        lists: result.lists,
        count: flights.length,
        sample: result.sample,
      },
      flights,
    };
  } catch (e) {
    return {
      scan: {
        ...base,
        status: 'error',
        strategy: 'none',
        clicks: 0,
        lists: [],
        count: 0,
        error: e instanceof Error ? e.message : String(e),
        sample: [],
      },
      flights: [],
    };
  }
}

/**
 * Reads the given tabs (the ones the planner just opened).
 *
 * Chrome may not render a never-visited background tab, so tabs that come back empty are
 * brought to the front one at a time and read again. Focus returns to this page afterwards.
 */
export async function scanFlightTabs(settings: Settings, tabIds: number[]): Promise<ScanResult> {
  const tabs = await Promise.all(tabIds.map((id) => browser.tabs.get(id)));

  const opts: ExtractOptions = {
    includeCheapest: settings.includeCheapest,
    expandMore: settings.expandMore,
    maxClicks: settings.maxClicks,
    waitMs: settings.waitMs,
    readyTimeoutMs: settings.readySeconds * 1000,
  };
  const results = await Promise.all(tabs.map((t) => scanTab(t, opts)));

  const self = await browser.tabs.getCurrent();
  for (let i = 0; i < results.length; i++) {
    if (results[i].scan.status !== 'empty') continue;
    const id = tabs[i].id!;
    await browser.tabs.update(id, { active: true });
    results[i] = await scanTab(await browser.tabs.get(id), opts);
  }
  if (self?.id != null) await browser.tabs.update(self.id, { active: true });

  return {
    scannedAt: Date.now(),
    tabs: results.map((r) => r.scan),
    flights: results.flatMap((r) => r.flights),
  };
}

/** Opens each URL in a background tab of this window, in order. Returns the tab ids. */
export async function openTabs(urls: string[]): Promise<number[]> {
  const win = await browser.windows.getCurrent();
  const ids: number[] = [];
  for (const url of urls) {
    const tab = await browser.tabs.create({ url, active: false, windowId: win.id });
    if (tab.id != null) ids.push(tab.id);
  }
  return ids;
}

export async function focusTab(tabId: number): Promise<void> {
  try {
    const tab = await browser.tabs.update(tabId, { active: true });
    if (tab?.windowId != null) await browser.windows.update(tab.windowId, { focused: true });
  } catch {
    /* the tab was closed since the scan */
  }
}
