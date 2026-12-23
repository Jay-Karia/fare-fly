import { fmtDate, fmtPrice } from '@/utils/format';
import type { Flight } from '@/utils/types';
import { Download01 } from '@untitledui/icons';
import { Badge, Button, cx } from './ui';

interface Props {
  rows: Array<{ key: string; best: Flight; count: number }>;
  selected: string;
  onSelect: (key: string) => void;
  onDownload: () => void;
}

export function DateSummary({ rows, selected, onSelect, onDownload }: Props) {
  if (rows.length === 0) return null;
  const lowest = Math.min(...rows.map((r) => r.best.price ?? Infinity));

  return (
    <section aria-label="Cheapest fare per date">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-gray-700">Cheapest per date</h2>
        <Button variant="secondary" size="sm" icon={Download01} onClick={onDownload}>
          Download CSV
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {rows.map(({ key, best, count }) => {
          const on = selected === key;
          return (
            <button
              key={key}
              onClick={() => onSelect(on ? '' : key)}
              title={`${count} flights · ${best.airline ?? 'airline unknown'}`}
              className={cx(
                'flex flex-col items-start gap-1 rounded-xl p-3.5 text-left shadow-xs transition',
                'focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none',
                on ? 'bg-brand-25 ring-2 ring-brand-600' : 'bg-white ring-1 ring-gray-200 hover:ring-gray-300',
              )}
            >
              <span className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-medium text-gray-500">{fmtDate(best)}</span>
                {best.price === lowest && <Badge tone="success">Lowest</Badge>}
              </span>
              <span className="text-lg font-semibold text-gray-900 tabular-nums">{fmtPrice(best)}</span>
              <span className="w-full truncate text-xs text-gray-500">{best.airline ?? '—'}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
