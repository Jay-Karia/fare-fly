import type { ButtonHTMLAttributes, ComponentType, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, ChevronDown, Plane } from '@untitledui/icons';

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

type IconType = ComponentType<{ className?: string }>;

/* ---------------------------------------------------------------- Button */

const BUTTON_STYLE = {
  primary: 'bg-brand-600 text-white shadow-xs hover:bg-brand-700 disabled:bg-brand-200 disabled:shadow-none',
  secondary:
    'bg-white text-gray-700 shadow-xs ring-1 ring-inset ring-gray-300 hover:bg-gray-50 hover:text-gray-800 disabled:text-gray-300 disabled:ring-gray-200',
  tertiary: 'text-gray-600 hover:bg-gray-50 hover:text-gray-700 disabled:text-gray-300',
  link: 'text-brand-700 hover:text-brand-800 disabled:text-gray-300',
} as const;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof BUTTON_STYLE;
  size?: 'sm' | 'md';
  icon?: IconType;
  iconTrailing?: IconType;
}

export function Button({ variant = 'primary', size = 'md', icon: Icon, iconTrailing: Trailing, className, children, ...rest }: ButtonProps) {
  const iconOnly = !children;
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition',
        'focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:cursor-not-allowed',
        variant !== 'link' && (size === 'sm' ? (iconOnly ? 'p-2' : 'px-3 py-2') : iconOnly ? 'p-2.5' : 'px-3.5 py-2.5'),
        BUTTON_STYLE[variant],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon className="size-5 shrink-0" />}
      {children}
      {Trailing && <Trailing className="size-5 shrink-0" />}
    </button>
  );
}

/* ----------------------------------------------------------------- Inputs */

const SHELL =
  'flex items-center gap-2 rounded-lg bg-white shadow-xs ring-1 ring-inset ring-gray-300 transition focus-within:ring-2 focus-within:ring-brand-600';

export function Shell({ children, className, compact }: { children: ReactNode; className?: string; compact?: boolean }) {
  return <div className={cx(SHELL, compact ? 'px-3 py-2' : 'px-3.5 py-2.5', className)}>{children}</div>;
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  icon?: ReactNode;
  compact?: boolean;
  wrapperClassName?: string;
}

export function TextField({ label, icon, compact, wrapperClassName, className, ...input }: TextFieldProps) {
  return (
    <label className={cx('flex min-w-0 flex-col gap-1.5', wrapperClassName)}>
      {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
      <Shell compact={compact} className="flex-1">
        {icon}
        <input
          className={cx('min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500', className)}
          {...input}
        />
      </Shell>
    </label>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  compact?: boolean;
  wrapperClassName?: string;
}

export function SelectField({ label, compact, wrapperClassName, className, children, ...select }: SelectFieldProps) {
  return (
    <label className={cx('flex min-w-0 flex-col gap-1.5', wrapperClassName)}>
      {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
      <Shell compact={compact} className="relative flex-1">
        <select
          className={cx('min-w-0 flex-1 appearance-none bg-transparent pr-6 text-sm text-gray-900 outline-none', className)}
          {...select}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 size-4 text-gray-500" />
      </Shell>
    </label>
  );
}

export function Checkbox({ label, hint, ...input }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode; hint?: ReactNode }) {
  return (
    <label className="flex items-start gap-2.5 text-sm">
      <input type="checkbox" className="mt-0.5 size-4 shrink-0 rounded border-gray-300 accent-brand-600" {...input} />
      <span>
        <span className="font-medium text-gray-700">{label}</span>
        {hint && <span className="block text-gray-500">{hint}</span>}
      </span>
    </label>
  );
}

/* ----------------------------------------------------------- Badge, Alert */

const BADGE = {
  gray: 'bg-gray-50 text-gray-700 ring-gray-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  success: 'bg-success-50 text-success-700 ring-success-200',
  warning: 'bg-warning-50 text-warning-700 ring-warning-200',
  error: 'bg-error-50 text-error-700 ring-error-200',
} as const;

export function Badge({ tone = 'gray', children, className }: { tone?: keyof typeof BADGE; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
        BADGE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const ALERT = {
  error: { box: 'bg-error-50 ring-error-200 text-error-700', Icon: AlertCircle },
  warning: { box: 'bg-warning-50 ring-warning-200 text-warning-700', Icon: AlertTriangle },
  success: { box: 'bg-success-50 ring-success-200 text-success-700', Icon: CheckCircle },
} as const;

export function Alert({ tone, children }: { tone: keyof typeof ALERT; children: ReactNode }) {
  const { box, Icon } = ALERT[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex items-start gap-3 rounded-xl p-3.5 text-sm ring-1 ring-inset', box)}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Logo */

export function Logo({ size = 'lg' }: { size?: 'sm' | 'lg' }) {
  return (
    <div
      className={cx(
        'grid shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100',
        size === 'lg' ? 'size-12' : 'size-9',
      )}
    >
      <Plane className={size === 'lg' ? 'size-6' : 'size-5'} />
    </div>
  );
}
