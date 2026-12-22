import { browser } from 'wxt/browser';
import { planItem, settingsItem } from '@/utils/storage';
import { DEFAULT_PLAN, type Plan } from '@/utils/planner';
import { DEFAULT_SETTINGS } from '@/utils/types';
import { Planner } from './Planner';
import { useStorageItem } from './useStorageItem';
import {Button} from "@/components/base/buttons/button"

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
    <div className="popup-box">
      <Planner stored={stored} storedReady={ready} maxTabs={settings.maxPlannedTabs} busy={false} onRun={(p) => void run(p)} />
      <Button onClick={() => void browser.runtime.openOptionsPage().then(() => window.close())}>
        Settings
      </Button>
    </div>
  );
}
