import { settingsItem } from '@/utils/storage';
import { DEFAULT_SETTINGS, type Settings } from '@/utils/types';
import { useStorageItem } from './useStorageItem';

export function Options() {
  const [settings, save] = useStorageItem(settingsItem, DEFAULT_SETTINGS);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => save({ ...settings, [k]: v });
  const num = (v: string, min: number, max: number, fallback: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  };

  return (
    <main className="options">
      <h1>Fare Scan settings</h1>
      <p className="muted">Changes save automatically.</p>

      <fieldset>
        <legend>Trip planner</legend>
        <label>
          Most tabs one date range may open
          <input
            type="number"
            min={1}
            max={60}
            value={settings.maxPlannedTabs}
            onChange={(e) => set('maxPlannedTabs', num(e.target.value, 1, 60, 31))}
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>Reading results</legend>
        <label>
          <input
            type="checkbox"
            checked={settings.includeCheapest}
            onChange={(e) => set('includeCheapest', e.target.checked)}
          />
          Also scan the “Cheapest” tab (the page is put back on its original tab afterwards)
        </label>
        <label>
          <input type="checkbox" checked={settings.expandMore} onChange={(e) => set('expandMore', e.target.checked)} />
          Click “View more flights” before reading
        </label>
        <label>
          Max clicks per tab
          <input
            type="number"
            min={1}
            max={6}
            disabled={!settings.expandMore}
            value={settings.maxClicks}
            onChange={(e) => set('maxClicks', num(e.target.value, 1, 6, 2))}
          />
        </label>
        <label>
          Pause after each click (ms)
          <input
            type="number"
            min={300}
            max={5000}
            step={100}
            disabled={!settings.expandMore}
            value={settings.waitMs}
            onChange={(e) => set('waitMs', num(e.target.value, 300, 5000, 1200))}
          />
        </label>
        <label>
          Wait for results to appear (seconds)
          <input
            type="number"
            min={2}
            max={30}
            value={settings.readySeconds}
            onChange={(e) => set('readySeconds', num(e.target.value, 2, 30, 8))}
          />
        </label>
      </fieldset>

      <button onClick={() => void save(DEFAULT_SETTINGS)}>Reset to defaults</button>
      <p className="muted">
        Tip: open Google Flights with <code>&amp;hl=en</code> in the address. The parser reads English labels.
      </p>
    </main>
  );
}
