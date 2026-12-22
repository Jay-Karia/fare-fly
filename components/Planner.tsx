import { useEffect, useRef, useState } from 'react';
import { Calendar, MarkerPin01, SearchLg } from '@untitledui/icons';
import { validatePlan, type Plan } from '@/utils/planner';
import { Button, Checkbox, cx, Shell, TextField } from './ui';

interface Props {
  stored: Plan;
  storedReady: boolean;
  maxTabs: number;
  busy: boolean;
  onRun: (plan: Plan) => void;
  /** "page" is the wide search bar, "popup" stacks the same fields */
  variant?: 'page' | 'popup';
}

export function Planner({ stored, storedReady, maxTabs, busy, onRun, variant = 'page' }: Props) {
  const compact = variant === 'popup';
  const [plan, setPlan] = useState<Plan>(stored);
  const seeded = useRef(false);
  useEffect(() => {
    if (storedReady && !seeded.current) {
      seeded.current = true;
      setPlan(stored);
    }
  }, [storedReady, stored]);

  const set = <K extends keyof Plan>(k: K, v: Plan[K]) => setPlan((p) => ({ ...p, [k]: v }));
  // Picking a first date should not leave the last date empty or earlier than it.
  const setStart = (v: string) =>
    setPlan((p) => ({ ...p, startDate: v, endDate: !p.endDate || p.endDate < v ? v : p.endDate }));

  const { errors, dates } = validatePlan(plan, maxTabs);
  const touched = !!(plan.from || plan.to || plan.startDate || plan.endDate);
  const dateInput = 'min-w-0 flex-1 bg-transparent text-sm font-medium text-gray-900 outline-none';

  return (
    <section aria-label="Trip planner" className={cx(!compact && 'mx-auto mt-8 w-full max-w-4xl')}>
      <div className={cx('grid gap-3', compact ? 'grid-cols-1' : 'lg:grid-cols-[1fr_1fr_auto_auto]')}>
        <TextField
          aria-label="From"
          placeholder="Where from? (MAA)"
          value={plan.from}
          onChange={(e) => set('from', e.target.value)}
          icon={<span className="size-4 shrink-0 rounded-full ring-2 ring-gray-400" />}
        />
        <TextField
          aria-label="To"
          placeholder="Where to? (BLR)"
          value={plan.to}
          onChange={(e) => set('to', e.target.value)}
          icon={<MarkerPin01 className="size-5 shrink-0 text-gray-500" />}
        />
        <Shell className="min-h-11">
          <Calendar className="size-5 shrink-0 text-gray-500" />
          <input
            type="date"
            aria-label="First departure"
            className={dateInput}
            value={plan.startDate}
            onChange={(e) => setStart(e.target.value)}
          />
          <span className="text-gray-400">–</span>
          <input
            type="date"
            aria-label="Last departure"
            className={dateInput}
            value={plan.endDate}
            min={plan.startDate || undefined}
            onChange={(e) => set('endDate', e.target.value)}
          />
        </Shell>
        <Button
          iconTrailing={SearchLg}
          disabled={busy || errors.length > 0}
          onClick={() => onRun(plan)}
          className={compact ? 'w-full' : undefined}
        >
          {busy ? 'Working…' : 'Search'}
        </Button>
      </div>

      <div className={cx('mt-3 flex flex-wrap items-center gap-x-5 gap-y-3', !compact && 'justify-center')}>
        <TextField
          compact
          label="Return after (days)"
          wrapperClassName="w-40"
          inputMode="numeric"
          placeholder="One way"
          value={plan.stayDays}
          onChange={(e) => set('stayDays', e.target.value.replace(/\D/g, ''))}
        />
        <TextField
          compact
          label="Currency"
          wrapperClassName="w-24"
          placeholder="INR"
          maxLength={3}
          value={plan.currency}
          onChange={(e) => set('currency', e.target.value.toUpperCase())}
        />
        <div className="self-end pb-2">
          <Checkbox
            label="Close tabs that scanned fine"
            checked={plan.closeAfter}
            onChange={(e) => set('closeAfter', e.target.checked)}
          />
        </div>
      </div>

      <p className={cx('mt-3 text-sm', errors.length && touched ? 'text-error-700' : 'text-gray-500', !compact && 'text-center')}>
        {errors.length === 0
          ? `${dates.length} tab${dates.length === 1 ? '' : 's'} will open, one per departure date (${dates[0]} to ${dates[dates.length - 1]}).`
          : touched
            ? errors[0]
            : 'One Google Flights tab opens for every departure date in the range.'}
      </p>
    </section>
  );
}
