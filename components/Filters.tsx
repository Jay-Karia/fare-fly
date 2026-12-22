import { NO_FILTERS, type FilterState } from '@/utils/query';

interface Props {
  value: FilterState;
  airlines: string[];
  onChange: (next: FilterState) => void;
}

export function Filters({ value, airlines, onChange }: Props) {
  const set = <K extends keyof FilterState>(k: K, v: FilterState[K]) => onChange({ ...value, [k]: v });
  const dirty = JSON.stringify(value) !== JSON.stringify(NO_FILTERS);

  return (
    <div className="filters">
      <label>
        Max price
        <input
          inputMode="numeric"
          placeholder="any"
          value={value.maxPrice}
          onChange={(e) => set('maxPrice', e.target.value.replace(/[^\d.]/g, ''))}
        />
      </label>
      <label>
        Stops
        <select value={value.maxStops} onChange={(e) => set('maxStops', e.target.value as FilterState['maxStops'])}>
          <option value="any">Any</option>
          <option value="0">Nonstop</option>
          <option value="1">Up to 1</option>
          <option value="2">Up to 2</option>
        </select>
      </label>
      <label>
        Airline
        <input
          list="airline-list"
          placeholder="any"
          value={value.airline}
          onChange={(e) => set('airline', e.target.value)}
        />
        <datalist id="airline-list">
          {airlines.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
      </label>
      {dirty && (
        <button className="link" onClick={() => onChange(NO_FILTERS)}>
          Clear
        </button>
      )}
    </div>
  );
}
