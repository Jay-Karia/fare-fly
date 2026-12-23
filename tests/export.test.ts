import assert from 'node:assert/strict';
import { toCheapestCSV } from '../utils/export';
import { cheapestByDate } from '../utils/query';
import type { Flight } from '../utils/types';

const f = (id: string, dateISO: string | null, date: string | null, price: number | null): Flight => ({
  id, tabId: 1, tabTitle: 't', date, dateISO, price, currency: null, currencyCode: null, airline: null, stops: 0,
  from: null, departs: null, to: null, arrives: null, duration: null, durationMin: null, departMin: null, listing: null, raw: id,
});

function t(name: string, fn: () => void) {
  try { fn(); console.log(`ok   ${name}`); } catch (e) { console.error(`FAIL ${name}\n`, e); process.exitCode = 1; }
}

t('two columns: date and the cheapest price of that date, in date order', () => {
  const rows = cheapestByDate([
    f('a', '2027-01-09', 'Sat, Jan 9', 5200),
    f('b', '2027-01-08', 'Fri, Jan 8', 4510),
    f('c', '2027-01-08', 'Fri, Jan 8', 4330), // cheaper on the same day wins
    f('d', '2027-01-09', 'Sat, Jan 9', 4560),
    f('e', '2027-01-10', 'Sun, Jan 10', null), // no price -> no row
  ]);
  assert.equal(toCheapestCSV(rows), 'date,cheapest_price\n2027-01-08,4330\n2027-01-09,4560');
});

t('falls back to the date text when the year-less date could not be parsed', () => {
  const csv = toCheapestCSV(cheapestByDate([f('a', null, 'Sat, Jan 9', 100)]));
  assert.equal(csv, 'date,cheapest_price\n"Sat, Jan 9",100');
});

t('no flights gives just the header', () => {
  assert.equal(toCheapestCSV([]), 'date,cheapest_price');
});
