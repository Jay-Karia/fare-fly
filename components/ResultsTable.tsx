import { ArrowDown, ArrowRight, ArrowUp } from '@untitledui/icons';
import { fmtDate, fmtPrice } from '@/utils/format';
import type { Sort, SortKey } from '@/utils/query';
import { focusTab } from '@/utils/scan';
import type { Flight } from '@/utils/types';
import { Badge, cx } from './ui';

interface Props {
  flights: Flight[];
  sort: Sort;
  onSort: (key: SortKey) => void;
  cheapest: number | null;
}

const COLUMNS: Array<{ key: SortKey | null; label: string; right?: boolean }> = [
  { key: 'date', label: 'Date' },
  { key: null, label: 'Airline' },
  { key: 'departs', label: 'Times' },
  { key: 'duration', label: 'Duration' },
  { key: 'stops', label: 'Stops' },
  { key: 'price', label: 'Price', right: true },
];

function Stops({ stops }: { stops: number | null }) {
  if (stops == null) return <span className="text-gray-400">—</span>;
  if (stops === 0) return <Badge tone="success">Nonstop</Badge>;
  return <Badge tone={stops === 1 ? 'gray' : 'warning'}>{stops} stop{stops > 1 ? 's' : ''}</Badge>;
}

export function ResultsTable({ flights, sort, onSort, cheapest }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50">
          <tr>
            {COLUMNS.map((c) => {
              const active = c.key != null && sort.key === c.key;
              return (
                <th
                  key={c.label}
                  scope="col"
                  aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cx('border-y border-gray-200 px-4 py-3 text-xs font-medium whitespace-nowrap text-gray-500', c.right && 'text-right')}
                >
                  {c.key ? (
                    <button
                      onClick={() => onSort(c.key!)}
                      className={cx('inline-flex items-center gap-1 hover:text-gray-700', active && 'text-gray-700')}
                    >
                      {c.label}
                      {active && (sort.dir === 'asc' ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />)}
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {flights.map((f) => {
            const best = f.price != null && f.price === cheapest;
            return (
              <tr
                key={f.id}
                onClick={() => void focusTab(f.tabId)}
                title={`${f.from ?? ''} → ${f.to ?? ''}\nClick to jump to this tab`}
                className={cx('cursor-pointer border-b border-gray-200 transition last:border-b-0', best ? 'bg-success-50/60 hover:bg-success-50' : 'hover:bg-gray-50')}
              >
                <td className="px-4 py-3.5 font-medium whitespace-nowrap text-gray-900">{fmtDate(f)}</td>
                <td className="max-w-56 truncate px-4 py-3.5 text-gray-600">{f.airline ?? '—'}</td>
                <td className="px-4 py-3.5 whitespace-nowrap text-gray-600">
                  <span className="inline-flex items-center gap-1.5">
                    {f.departs ?? '—'}
                    <ArrowRight className="size-3.5 text-gray-400" />
                    {f.arrives ?? '—'}
                  </span>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-gray-600">{f.duration ?? '—'}</td>
                <td className="px-4 py-3.5">
                  <Stops stops={f.stops} />
                </td>
                <td className="px-4 py-3.5 text-right font-semibold whitespace-nowrap text-gray-900 tabular-nums">
                  {best && <Badge tone="success" className="mr-2 align-middle">Lowest</Badge>}
                  {fmtPrice(f)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {flights.length === 0 && <p className="px-4 py-10 text-center text-sm text-gray-500">No flights match the current filters.</p>}
    </div>
  );
}
