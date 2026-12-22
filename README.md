# Fare Scan

Chrome extension (WXT + React + TypeScript). Enter a route and a departure date range: it opens one
Google Flights tab per date, reads them all, and shows every fare in one sortable, filterable table.

## Install the built extension
1. Unzip `fare-scan-0.1.0-chrome.zip`.
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, pick the unzipped folder.
3. Then click the extension icon, enter From / To and the departure date range, and press **Open tabs & scan**. The tabs open for you and the results appear in a new tab.

## UI
Tailwind CSS v4 with Untitled UI's light theme: its colour tokens and Inter font are in `components/styles.css`, its icons come from
`@untitledui/icons`, and `components/ui.tsx` holds the small Button / Input / Badge / Alert kit styled after Untitled UI.

## Develop
    npm install
    npm run dev        # hot-reloading dev build in a temporary Chrome profile
    npm run compile    # typecheck
    npm test           # extractor tests against mock DOM
    npm run zip        # production zip in .output/

## Where things live
- `utils/extract.ts`  runs inside the tab; strategies (aria-label, visible-text) are a chain you can extend
- `utils/scan.ts`     finds tabs, waits for load, injects the extractor, merges results
- `utils/normalize.ts`, `query.ts`, `export.ts`  dates/currency, filters/sort, CSV/JSON
- `components/`       popup (`Popup` + `Planner` form), results page (`ScannerApp`) and settings page (`Options`)

## How a trip runs
Enter From, To, a first and last departure date (and optionally "return after N days" and a currency). The extension opens
one Google Flights tab per date using the `q=` search URL, scans them all, and shows the results. Tabs that come back empty
are brought to the front one at a time and read again. The tab limit is in Settings (default 31).

## Best and Cheapest tabs
By default each Flights tab is scanned on both its "Best" and "Cheapest" results tabs (merged, no duplicates), then put back on the tab it started on. Turn this off in Settings.

## If a field comes back empty
Use **Tab status -> Copy diagnostics**. It includes the raw labels the parser saw, so you can
adjust the regexes in `utils/extract.ts` without opening DevTools.
