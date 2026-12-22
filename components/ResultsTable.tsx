import { focusTab } from '@/utils/scan';
import { fmtDate, fmtPrice, fmtStops } from '@/utils/format';
import type { Sort, SortKey } from '@/utils/query';
import type { Flight } from '@/utils/types';

interface Props {
  flights: Flight[];
  sort: Sort;
  onSort: (key: SortKey) => void;
  cheapest: number | null;
}

const COLUMNS: Array<{ key: SortKey; label: string; right?: boolean }> = [
  { key: 'date', label: 'Date' },
  { key: 'departs', label: 'Times' },
  { key: 'duration', label: 'Duration' },
  { key: 'stops', label: 'Stops' },
  { key: 'price', label: 'Price', right: true },
];

export function ResultsTable({ flights, sort, onSort, cheapest }: Props) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {COLUMNS.slice(0, 1).map((c) => (
              <Th key={c.key} col={c} sort={sort} onSort={onSort} />
            ))}
            <th>Airline</th>
            {COLUMNS.slice(1).map((c) => (
              <Th key={c.key} col={c} sort={sort} onSort={onSort} />
            ))}
          </tr>
        </thead>
        <tbody>
          {flights.map((f) => (
            <tr
              key={f.id}
              onClick={() => void focusTab(f.tabId)}
              title={`${f.from ?? ''} → ${f.to ?? ''}\nClick to jump to this tab`}
              className={f.price != null && f.price === cheapest ? 'best-row' : ''}
            >
              <td>{fmtDate(f)}</td>
              <td className="airline">{f.airline ?? '—'}</td>
              <td className="nowrap">
                {f.departs ?? '—'} → {f.arrives ?? '—'}
              </td>
              <td className="nowrap">{f.duration ?? '—'}</td>
              <td className="nowrap">{fmtStops(f.stops)}</td>
              <td className="num">{fmtPrice(f)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {flights.length === 0 && <p className="muted pad">No flights match the current filters.</p>}
    </div>
  );
}

function Th({
  col,
  sort,
  onSort,
}: {
  col: { key: SortKey; label: string; right?: boolean };
  sort: Sort;
  onSort: (key: SortKey) => void;
}) {
  const active = sort.key === col.key;
  return (
    <th
      className={col.right ? 'num' : ''}
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button className="th-btn" onClick={() => onSort(col.key)}>
        {col.label}
        <span aria-hidden>{active ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}</span>
      </button>
    </th>
  );
}
