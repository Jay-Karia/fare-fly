import { NO_FILTERS, type FilterState } from '@/utils/query';
import { Button, SelectField, TextField } from './ui';

interface Props {
  value: FilterState;
  airlines: string[];
  onChange: (next: FilterState) => void;
}

export function Filters({ value, airlines, onChange }: Props) {
  const set = <K extends keyof FilterState>(k: K, v: FilterState[K]) => onChange({ ...value, [k]: v });
  const dirty = JSON.stringify(value) !== JSON.stringify(NO_FILTERS);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <TextField
        compact
        label="Max price"
        wrapperClassName="w-36"
        inputMode="numeric"
        placeholder="Any"
        value={value.maxPrice}
        onChange={(e) => set('maxPrice', e.target.value.replace(/[^\d.]/g, ''))}
      />
      <SelectField
        compact
        label="Stops"
        wrapperClassName="w-36"
        value={value.maxStops}
        onChange={(e) => set('maxStops', e.target.value as FilterState['maxStops'])}
      >
        <option value="any">Any</option>
        <option value="0">Nonstop</option>
        <option value="1">Up to 1</option>
        <option value="2">Up to 2</option>
      </SelectField>
      <TextField
        compact
        label="Airline"
        wrapperClassName="w-48"
        list="airline-list"
        placeholder="Any"
        value={value.airline}
        onChange={(e) => set('airline', e.target.value)}
      />
      <datalist id="airline-list">
        {airlines.map((a) => (
          <option key={a} value={a} />
        ))}
      </datalist>
      {dirty && (
        <Button variant="link" className="pb-2" onClick={() => onChange(NO_FILTERS)}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
