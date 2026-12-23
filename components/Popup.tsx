import { Settings01 } from '@untitledui/icons';
import { browser } from 'wxt/browser';
import { DEFAULT_PLAN, type Plan } from '@/utils/planner';
import { planItem, settingsItem } from '@/utils/storage';
import { DEFAULT_SETTINGS } from '@/utils/types';
import { Planner } from './Planner';
import { Button, Logo } from './ui';
import { useStorageItem } from './useStorageItem';

/** Open (or reuse) the results tab in this window and tell it to run the saved trip. */
async function openResultsAndRun() {
  const page = browser.runtime.getURL('/results.html');
  const open = await browser.tabs.query({ currentWindow: true, url: `${page}*` });
  const target = `${page}?run=1`;
  if (open[0]?.id != null) {
    // reuse the results tab instead of piling up copies
    await browser.tabs.update(open[0].id, { url: target, active: true });
  } else {
    await browser.tabs.create({ url: target });
  }
  window.close();
}

export function Popup() {
  const [settings] = useStorageItem(settingsItem, DEFAULT_SETTINGS);
  const [stored, savePlan, ready] = useStorageItem(planItem, DEFAULT_PLAN);

  // A popup closes as soon as tabs open, so it only collects the trip. The results page runs it.
  const run = async (plan: Plan) => {
    await savePlan(plan);
    await openResultsAndRun();
  };

  return (
    <div className="w-[400px] bg-white p-4">
      <header className="flex items-center gap-3">
        <Logo size="sm" />
        <div className="min-w-0 flex-1">
          <h1 className="text-md font-semibold text-gray-900">FareFly</h1>
          <p className="text-sm text-gray-500">Compare flights and fares across a range of dates</p>
        </div>
        <Button
          variant="tertiary"
          size="sm"
          icon={Settings01}
          aria-label="Settings"
          onClick={() => void browser.runtime.openOptionsPage().then(() => window.close())}
        />
      </header>

      <div className="mt-4">
        <Planner
          variant="popup"
          stored={stored}
          storedReady={ready}
          maxTabs={settings.maxPlannedTabs}
          busy={false}
          onRun={(p) => void run(p)}
        />
      </div>
    </div>
  );
}
