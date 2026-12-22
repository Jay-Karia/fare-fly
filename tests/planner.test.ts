import assert from 'node:assert/strict';
import { addDays, buildUrl, datesInRange, DEFAULT_PLAN, isIsoDate, validatePlan, type Plan } from '../utils/planner';

const plan: Plan = { ...DEFAULT_PLAN, from: 'MAA', to: 'Bengaluru', startDate: '2026-12-30', endDate: '2027-01-02' };

function t(name: string, fn: () => void) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    console.error(`FAIL ${name}\n`, e);
    process.exitCode = 1;
  }
}

t('date range is inclusive and crosses the year', () => {
  assert.deepEqual(datesInRange('2026-12-30', '2027-01-02'), ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  assert.deepEqual(datesInRange('2027-01-05', '2027-01-05'), ['2027-01-05']);
  assert.deepEqual(datesInRange('2027-01-05', '2027-01-04'), []);
});

t('real calendar dates only', () => {
  assert.equal(isIsoDate('2027-02-31'), false);
  assert.equal(isIsoDate('2028-02-29'), true);
  assert.equal(isIsoDate('09/01/2027'), false);
  assert.equal(addDays('2027-02-27', 3), '2027-03-02');
});

t('one-way url', () => {
  const u = new URL(buildUrl(plan, '2026-12-30'));
  assert.equal(u.origin + u.pathname, 'https://www.google.com/travel/flights');
  assert.equal(u.searchParams.get('q'), 'One way flights from MAA to Bengaluru on 2026-12-30');
  assert.equal(u.searchParams.get('hl'), 'en');
  assert.equal(u.searchParams.get('curr'), null);
});

t('round-trip url with currency', () => {
  const u = new URL(buildUrl({ ...plan, stayDays: '5', currency: 'inr' }, '2027-01-09'));
  assert.equal(u.searchParams.get('q'), 'Round trip flights from MAA to Bengaluru on 2027-01-09 returning 2027-01-14');
  assert.equal(u.searchParams.get('curr'), 'INR');
});

t('valid plan yields dates', () => {
  const v = validatePlan(plan, 31);
  assert.equal(v.errors.length, 0);
  assert.equal(v.dates.length, 4);
});

t('validation errors', () => {
  assert.ok(validatePlan(DEFAULT_PLAN, 31).errors.length >= 3);
  assert.match(validatePlan({ ...plan, to: 'maa' }, 31).errors[0], /same/);
  assert.match(validatePlan({ ...plan, endDate: '2026-12-01' }, 31).errors[0], /before/);
  assert.match(validatePlan({ ...plan, stayDays: 'abc' }, 31).errors[0], /Return-after/);
  assert.match(validatePlan({ ...plan, currency: 'rupees' }, 31).errors[0], /Currency/);
  const tooMany = validatePlan({ ...plan, startDate: '2026-12-01', endDate: '2027-01-31' }, 31);
  assert.match(tooMany.errors[0], /62 dates/);
  assert.equal(tooMany.dates.length, 0);
});
