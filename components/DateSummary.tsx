import { fmtDate, fmtPrice } from '@/utils/format';
import type { Flight } from '@/utils/types';

interface Props {
  rows: Array<{ key: string; best: Flight; count: number }>;
  selected: string;
  onSelect: (key: string) => void;
}

export function DateSummary({ rows, selected, onSelect }: Props) {
  if (rows.length === 0) return null;
  const lowest = Math.min(...rows.map((r) => r.best.price ?? Infinity));

  return (
    <section className="summary" aria-label="Cheapest fare per date">
      <h2>Cheapest per date</h2>
      <div className="chips">
        {rows.map(({ key, best, count }) => (
          <button
            key={key}
            className={['chip', best.price === lowest ? 'best' : '', selected === key ? 'on' : ''].join(' ')}
            onClick={() => onSelect(selected === key ? '' : key)}
            title={`${count} flights · ${best.airline ?? 'airline unknown'}`}
          >
            <span className="chip-date">{fmtDate(best)}</span>
            <span className="chip-price">{fmtPrice(best)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
