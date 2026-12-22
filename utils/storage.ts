import { storage } from 'wxt/utils/storage';
import { DEFAULT_PLAN, type Plan } from './planner';
import { DEFAULT_SETTINGS, type ScanResult, type Settings } from './types';

/** Synced across the user's browsers. */
export const settingsItem = storage.defineItem<Settings>('sync:settings', {
  fallback: DEFAULT_SETTINGS,
});

/**
 * The popup closes whenever you click back into a tab, so the last scan is kept here
 * and shown again when it reopens.
 */
export const lastScanItem = storage.defineItem<ScanResult | null>('local:lastScan', {
  fallback: null,
});

/** Last trip the user planned, so the form is pre-filled next time. */
export const planItem = storage.defineItem<Plan>('local:plan', {
  fallback: DEFAULT_PLAN,
});
