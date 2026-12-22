import type { ReactNode } from 'react';
import { Logo, Button, Checkbox, TextField } from './ui';
import { settingsItem } from '@/utils/storage';
import { DEFAULT_SETTINGS, type Settings } from '@/utils/types';
import { useStorageItem } from './useStorageItem';

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-white p-6 shadow-xs ring-1 ring-gray-200">
      <h2 className="text-md font-semibold text-gray-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      <div className="mt-5 flex flex-col gap-4">{children}</div>
    </section>
  );
}

export function Options() {
  const [settings, save] = useStorageItem(settingsItem, DEFAULT_SETTINGS);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => save({ ...settings, [k]: v });
  const num = (v: string, min: number, max: number, fallback: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-5 px-6 py-12">
      <header className="flex items-center gap-4">
        <Logo />
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500">Changes save automatically.</p>
        </div>
      </header>

      <Card title="Trip planner" description="Guard against a typo opening hundreds of tabs.">
        <TextField
          label="Most tabs one date range may open"
          type="number"
          min={1}
          max={60}
          value={settings.maxPlannedTabs}
          onChange={(e) => set('maxPlannedTabs', num(e.target.value, 1, 60, 31))}
        />
      </Card>

      <Card title="Reading results" description="How each Google Flights tab is read.">
        <Checkbox
          label="Also scan the “Cheapest” tab"
          hint="The page is put back on its original tab afterwards."
          checked={settings.includeCheapest}
          onChange={(e) => set('includeCheapest', e.target.checked)}
        />
        <Checkbox
          label="Click “View more flights” before reading"
          checked={settings.expandMore}
          onChange={(e) => set('expandMore', e.target.checked)}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField
            label="Max clicks per tab"
            type="number"
            min={1}
            max={6}
            disabled={!settings.expandMore}
            value={settings.maxClicks}
            onChange={(e) => set('maxClicks', num(e.target.value, 1, 6, 2))}
          />
          <TextField
            label="Pause after click (ms)"
            type="number"
            min={300}
            max={5000}
            step={100}
            disabled={!settings.expandMore}
            value={settings.waitMs}
            onChange={(e) => set('waitMs', num(e.target.value, 300, 5000, 1200))}
          />
          <TextField
            label="Wait for results (s)"
            type="number"
            min={2}
            max={30}
            value={settings.readySeconds}
            onChange={(e) => set('readySeconds', num(e.target.value, 2, 30, 8))}
          />
        </div>
      </Card>

      <div>
        <Button variant="secondary" onClick={() => void save(DEFAULT_SETTINGS)}>
          Reset to defaults
        </Button>
      </div>
    </main>
  );
}
