import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { extractFlights } from '../utils/extract';
import { durationToMin, enrich, parseDateLabel, timeToMin } from '../utils/normalize';
import type { ExtractOptions } from '../utils/types';

const OPTS: ExtractOptions = { includeCheapest: false, expandMore: true, maxClicks: 3, waitMs: 10, readyTimeoutMs: 300 };
const NNBSP = '\u202f'; // what Chrome puts before AM/PM

function useDom(body: string) {
  const dom = new JSDOM(`<!doctype html><body>${body}</body>`);
  (globalThis as any).document = dom.window.document;
  return dom;
}

const label = (price: string, airline: string, dep: string, arr: string, dur: string, stops = 'Nonstop flight') =>
  `From ${price} Indian rupees round trip total. ${stops} with ${airline}. ` +
  `Leaves Chennai International Airport at ${dep.replace(' ', NNBSP)} on Friday, January 9 and arrives at ` +
  `Kempegowda International Airport Bengaluru at ${arr.replace(' ', NNBSP)} on Friday, January 9. ` +
  `Total duration ${dur}. Select flight`;

async function run(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`ok   ${name}`);
  } catch (e) {
    console.error(`FAIL ${name}\n`, e);
    process.exitCode = 1;
  }
}

await run('aria-label strategy parses every field and dedupes', async () => {
  const a = label('5432', 'IndiGo', '6:05 AM', '7:20 AM', '1 hr 15 min');
  const b = label('7,210', 'Air India', '9:30 PM', '11:05 PM', '1 hr 35 min', '1 stop flight');
  useDom(`<ul>
    <li><div aria-label="${a}">row</div></li>
    <li><div aria-label="${a}">same row again</div></li>
    <li><div aria-label="${b}">row</div></li>
    <li><div aria-label="Sort by">noise</div></li>
  </ul>`);

  const r = await extractFlights(OPTS);
  assert.equal(r.strategy, 'aria-label');
  assert.equal(r.flights.length, 2);

  const [x, y] = r.flights;
  assert.equal(x.price, 5432);
  assert.equal(x.currency, 'Indian rupees');
  assert.equal(x.airline, 'IndiGo');
  assert.equal(x.stops, 0);
  assert.equal(x.departs, '6:05 AM');
  assert.equal(x.arrives, '7:20 AM');
  assert.equal(x.date, 'Friday, January 9');
  assert.equal(x.duration, '1 hr 15 min');
  assert.match(x.from ?? '', /Chennai/);
  assert.match(x.to ?? '', /Bengaluru/);

  assert.equal(y.price, 7210);
  assert.equal(y.stops, 1);
  assert.equal(y.airline, 'Air India');
});

await run('clicks "View more flights" until it disappears', async () => {
  const dom = useDom(`<div id="list"><div aria-label="${label('5000', 'IndiGo', '6:05 AM', '7:20 AM', '1 hr 15 min')}"></div></div>
    <button id="more">View more flights</button>`);
  const doc = dom.window.document;
  doc.getElementById('more')!.addEventListener('click', () => {
    const d = doc.createElement('div');
    d.setAttribute('aria-label', label('6000', 'Vistara', '8:00 AM', '9:15 AM', '1 hr 15 min'));
    doc.getElementById('list')!.appendChild(d);
    doc.getElementById('more')!.remove();
  });

  const r = await extractFlights(OPTS);
  assert.equal(r.clicks, 1);
  assert.equal(r.flights.length, 2);
});

await run('does not click when expandMore is off', async () => {
  useDom(`<div aria-label="${label('5000', 'IndiGo', '6:05 AM', '7:20 AM', '1 hr 15 min')}"></div>
    <button>View more flights</button>`);
  const r = await extractFlights({ ...OPTS, expandMore: false });
  assert.equal(r.clicks, 0);
});

await run('visible-text fallback when there are no aria labels', async () => {
  useDom(`<input aria-label="Departure" value="Fri, Jan 9" />
    <ul>
      <li>6:05 AM – 7:20 AM IndiGo 1 hr 15 min Nonstop ₹5,432</li>
      <li>9:30 PM – 11:05 PM Air India 1 hr 35 min 1 stop ₹7,210</li>
      <li>Filters and sorting</li>
    </ul>`);
  const r = await extractFlights(OPTS);
  assert.equal(r.strategy, 'visible-text');
  assert.equal(r.flights.length, 2);
  assert.equal(r.flights[0].price, 5432);
  assert.equal(r.flights[0].currency, '₹');
  assert.equal(r.flights[0].stops, 0);
  assert.equal(r.flights[0].date, 'Fri, Jan 9');
  assert.equal(r.flights[1].stops, 1);
});

await run('empty page returns strategy none with a debug sample', async () => {
  useDom(`<div aria-label="${'x'.repeat(80)}"></div>`);
  const r = await extractFlights(OPTS);
  assert.equal(r.strategy, 'none');
  assert.equal(r.flights.length, 0);
  assert.equal(r.sample.length, 1);
});

await run('normalisation helpers', async () => {
  const now = new Date(2026, 11, 22); // 22 Dec 2026
  assert.equal(parseDateLabel('Friday, January 9', now), '2027-01-09'); // next year
  assert.equal(parseDateLabel('Thu, Dec 24', now), '2026-12-24');
  assert.equal(parseDateLabel('nonsense', now), null);
  assert.equal(durationToMin('1 hr 15 min'), 75);
  assert.equal(durationToMin('2 hr'), 120);
  assert.equal(durationToMin('45 min'), 45);
  assert.equal(timeToMin('12:05 AM'), 5);
  assert.equal(timeToMin(`9:30${NNBSP}PM`), 21 * 60 + 30);

  const [f] = enrich(
    [{ date: 'Friday, January 9', price: 1, currency: 'Indian rupees', airline: null, stops: 0, from: null, departs: '6:05 AM', to: null, arrives: null, duration: '1 hr 15 min', listing: null, raw: '' }],
    { id: 7, title: 't' },
  );
  assert.equal(f.currencyCode, 'INR');
  assert.equal(f.durationMin, 75);
  assert.equal(f.departMin, 365);
  assert.equal(f.tabId, 7);
});

await run('reads the Cheapest tab, merges duplicates, restores the original tab', async () => {
  const best = [
    label('5432', 'IndiGo', '6:05 AM', '7:20 AM', '1 hr 15 min'),
    label('7,210', 'Air India', '9:30 PM', '11:05 PM', '1 hr 35 min', '1 stop flight'),
  ];
  const cheap = [
    label('4100', 'Akasa Air', '5:00 AM', '6:20 AM', '1 hr 20 min'),
    best[0], // appears in both lists
  ];
  const dom = useDom(`<div role="tablist">
      <div role="tab" id="t-best" aria-selected="true">Best</div>
      <div role="tab" id="t-cheap" aria-selected="false">Cheapest from ₹4,100</div>
    </div><div id="list"></div>`);
  const doc = dom.window.document;
  const render = (labels: string[]) => {
    doc.getElementById('list')!.innerHTML = labels.map((l) => `<div aria-label="${l}"></div>`).join('');
  };
  const select = (id: string, labels: string[]) => () => {
    doc.querySelectorAll('[role=tab]').forEach((t) => t.setAttribute('aria-selected', String(t.id === id)));
    render(labels);
  };
  render(best);
  doc.getElementById('t-best')!.addEventListener('click', select('t-best', best));
  doc.getElementById('t-cheap')!.addEventListener('click', select('t-cheap', cheap));

  const r = await extractFlights({ ...OPTS, includeCheapest: true });
  assert.deepEqual(r.lists, ['Best', 'Cheapest']);
  assert.equal(r.flights.length, 3); // 2 + 1 new, the shared one is not doubled
  const byAirline = Object.fromEntries(r.flights.map((f) => [f.airline, f.listing]));
  assert.equal(byAirline['IndiGo'], 'Best, Cheapest');
  assert.equal(byAirline['Air India'], 'Best');
  assert.equal(byAirline['Akasa Air'], 'Cheapest');
  assert.equal(doc.getElementById('t-best')!.getAttribute('aria-selected'), 'true'); // restored
});

await run('includeCheapest off leaves the other tab alone', async () => {
  const dom = useDom(`<div role="tab" id="a" aria-selected="true">Best</div>
    <div role="tab" id="b" aria-selected="false">Cheapest</div>
    <div aria-label="${label('5432', 'IndiGo', '6:05 AM', '7:20 AM', '1 hr 15 min')}"></div>`);
  let clicked = false;
  dom.window.document.getElementById('b')!.addEventListener('click', () => (clicked = true));
  const r = await extractFlights(OPTS);
  assert.equal(clicked, false);
  assert.deepEqual(r.lists, ['Best']);
});
