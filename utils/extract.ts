import type { ExtractOptions, ExtractResult, RawFlight, Strategy } from './types';

/**
 * Runs INSIDE a Google Flights tab (injected with chrome.scripting.executeScript).
 *
 * It must stay fully self-contained: the function is serialised and sent to the page,
 * so it cannot use imports, module-level constants or anything outside its own body.
 *
 * Reading a list (no CSS class names anywhere), in order:
 *   1. aria-label   - every result row carries one long human-readable label
 *   2. visible-text - rows found by role/tag whose text has times and a price
 * Add a strategy by writing another `() => RawFlight[]` and appending it to `chain`.
 *
 * The results page has "Best" and "Cheapest" tabs. Each is read in turn (the page's
 * original tab is restored afterwards) and the rows are merged without duplicates.
 */
export async function extractFlights(opts: ExtractOptions): Promise<ExtractResult> {
  const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
  // Chrome puts narrow no-break spaces in times ("6:05 AM"); flatten all of that.
  const norm = (s: string) => s.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/\s+/g, ' ').trim();
  const textOf = (el: Element) => norm((el as HTMLElement).innerText || el.textContent || '');

  const RE_DEP = /Leaves (.+?) at (\d{1,2}:\d{2} ?[AP]M) on ([A-Za-z]+, [A-Za-z]+ \d{1,2})/i;
  const RE_ARR = /arrives at (.+?) at (\d{1,2}:\d{2} ?[AP]M) on ([A-Za-z]+, [A-Za-z]+ \d{1,2})/i;
  const RE_PRICE_WORDS =
    /(\d[\d,]*(?:\.\d+)?)\s+((?:[A-Za-z]+ )?(?:rupees?|dollars?|euros?|pounds?|yen|dirhams?|francs?|kron(?:a|or|e|er)|pesos?|reais|real|rand|baht|ringgit|dong|won|zlotys?|yuan|renminbi|forints?|lei|leva|shekels?|riyals?|dinars?))\b/i;
  const RE_PRICE_SYMBOL =
    /(₹|\$|€|£|¥|INR|USD|EUR|GBP|JPY|AUD|CAD|AED|SGD|CHF|CNY|THB|MYR)\s?(\d[\d,]*(?:\.\d+)?)/;
  const RE_TIME_G = /\d{1,2}:\d{2} ?[AP]M/gi;
  const RE_DURATION = /(\d+ hr(?: \d+ min)?|\d+ min)/i;

  const parseStops = (t: string): number | null => {
    if (/non-?stop/i.test(t)) return 0;
    const m = t.match(/(\d+) stops?/i);
    return m ? parseInt(m[1], 10) : null;
  };
  const toNumber = (s: string) => Number(s.replace(/,/g, ''));

  // ---- readers -----------------------------------------------------------------------------
  const ariaLabels = (): string[] => {
    const out: string[] = [];
    const seen = new Set<string>();
    document.querySelectorAll('[aria-label]').forEach((el) => {
      const l = norm(el.getAttribute('aria-label') ?? '');
      if (l.length > 40 && /\bleaves\b/i.test(l) && /\barrives\b/i.test(l) && !seen.has(l)) {
        seen.add(l);
        out.push(l);
      }
    });
    return out;
  };

  const textRows = (): string[] => {
    const cands = Array.from(document.querySelectorAll('li, [role="listitem"]')).filter((el) => {
      const t = textOf(el);
      return (t.match(RE_TIME_G)?.length ?? 0) >= 2 && (RE_PRICE_SYMBOL.test(t) || RE_PRICE_WORDS.test(t));
    });
    // keep only the innermost matches so a wrapping <ul> item is not counted twice
    return cands.filter((el) => !cands.some((o) => o !== el && el.contains(o))).map(textOf);
  };

  const pageDate = (): string | null => {
    const inp = document.querySelector<HTMLInputElement>('input[aria-label*="Departure" i]');
    return inp && inp.value ? norm(inp.value) : null;
  };

  const fromAria = (): RawFlight[] =>
    ariaLabels().map((label) => {
      const dep = label.match(RE_DEP);
      const arr = label.match(RE_ARR);
      const price = label.match(RE_PRICE_WORDS);
      const airline = label.match(/flights? with ([^.]+)\./i);
      const duration = label.match(/Total duration ([^.]+)\./i);
      return {
        date: dep ? dep[3] : null,
        price: price ? toNumber(price[1]) : null,
        currency: price ? price[2] : null,
        airline: airline ? airline[1].trim() : null,
        stops: parseStops(label),
        from: dep ? dep[1] : null,
        departs: dep ? dep[2] : null,
        to: arr ? arr[1] : null,
        arrives: arr ? arr[2] : null,
        duration: duration ? duration[1].trim() : null,
        listing: null,
        raw: label,
      };
    });

  const fromText = (): RawFlight[] => {
    const date = pageDate();
    return textRows().map((t) => {
      const times = t.match(RE_TIME_G) ?? [];
      const sym = t.match(RE_PRICE_SYMBOL);
      const words = sym ? null : t.match(RE_PRICE_WORDS);
      const duration = t.match(RE_DURATION);
      return {
        date,
        price: sym ? toNumber(sym[2]) : words ? toNumber(words[1]) : null,
        currency: sym ? sym[1] : words ? words[2] : null,
        airline: null,
        stops: parseStops(t),
        from: null,
        departs: times[0] ?? null,
        to: null,
        arrives: times[1] ?? null,
        duration: duration ? duration[1] : null,
        listing: null,
        raw: t.slice(0, 400),
      };
    });
  };

  const chain: Array<{ name: Strategy; run: () => RawFlight[] }> = [
    { name: 'aria-label', run: fromAria },
    { name: 'visible-text', run: fromText },
  ];

  const readCurrent = (): { flights: RawFlight[]; strategy: Strategy } => {
    for (const s of chain) {
      const flights = s.run();
      if (flights.length > 0) return { flights, strategy: s.name };
    }
    return { flights: [], strategy: 'none' };
  };

  const signature = () => ariaLabels().join('|') + textRows().join('|');

  // ---- page helpers ----------------------------------------------------------------------
  const waitForRows = async (timeoutMs: number) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (ariaLabels().length > 0 || textRows().length > 0) return;
      await sleep(250);
    }
  };

  let clicks = 0;
  const findMoreButton = (): HTMLElement | undefined =>
    Array.from(document.querySelectorAll<HTMLElement>('button, [role="button"]')).find((b) => {
      const t = norm(`${b.getAttribute('aria-label') ?? ''} ${b.textContent ?? ''}`);
      return /more flights/i.test(t) && !/fewer|less/i.test(t) && !b.hidden && b.getAttribute('aria-hidden') !== 'true';
    });

  const expand = async () => {
    if (!opts.expandMore) return;
    let n = 0;
    while (n < opts.maxClicks) {
      const btn = findMoreButton();
      if (!btn) break;
      btn.click();
      n++;
      clicks++;
      await sleep(opts.waitMs);
    }
  };

  // The "Best" / "Cheapest" tabs above the results.
  const nameOf = (t: Element): string => {
    const m = norm(t.getAttribute('aria-label') || t.textContent || '').match(/^(best|cheapest)\b/i);
    return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : '';
  };
  const listTabs = (): HTMLElement[] =>
    Array.from(document.querySelectorAll<HTMLElement>('[role="tab"]')).filter((t) => nameOf(t) !== '');
  const findTab = (name: string) => listTabs().find((t) => nameOf(t) === name);
  const isSelected = (t: Element | undefined) => !!t && t.getAttribute('aria-selected') === 'true';

  // ---- run -----------------------------------------------------------------------------------
  await waitForRows(opts.readyTimeoutMs);

  const merged = new Map<string, RawFlight>();
  const lists: string[] = [];
  let strategy: Strategy = 'none';

  const collect = (name: string | null) => {
    const r = readCurrent();
    if (strategy === 'none') strategy = r.strategy;
    if (name && !lists.includes(name)) lists.push(name);
    for (const f of r.flights) {
      const have = merged.get(f.raw);
      if (!have) {
        merged.set(f.raw, { ...f, listing: name });
      } else if (name && have.listing !== name && !(have.listing ?? '').split(', ').includes(name)) {
        have.listing = have.listing ? `${have.listing}, ${name}` : name;
      }
    }
  };

  const startTabs = listTabs();
  const originalName = startTabs.find(isSelected) ? nameOf(startTabs.find(isSelected)!) : null;

  await expand();
  collect(originalName);

  if (opts.includeCheapest) {
    const others = startTabs.map(nameOf).filter((n) => n !== originalName);
    for (const name of [...new Set(others)]) {
      const tab = findTab(name);
      if (!tab) continue;
      const before = signature();
      tab.click();

      // wait for the tab to become active and the list underneath to change
      const t0 = Date.now();
      while (Date.now() - t0 < 2500 && !(isSelected(findTab(name)) && signature() !== before)) await sleep(150);
      await sleep(opts.waitMs);
      await waitForRows(3000);

      await expand();
      collect(name);
    }
    // leave the page the way it was found
    if (originalName && !isSelected(findTab(originalName))) findTab(originalName)?.click();
  }

  const flights = [...merged.values()];
  if (flights.length > 0) return { flights, strategy, clicks, lists, sample: flights.slice(0, 2).map((f) => f.raw) };

  // Nothing matched: return a few long labels so the parser can be adjusted from real data.
  const sample = Array.from(document.querySelectorAll('[aria-label]'))
    .map((el) => norm(el.getAttribute('aria-label') ?? ''))
    .filter((l) => l.length > 60)
    .slice(0, 5);
  return { flights: [], strategy: 'none', clicks, lists, sample };
}
