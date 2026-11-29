// Bộ component giao diện dùng chung
import { ChevronLeft, ChevronRight, LoaderCircle } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../utils/cn';
import { initials } from '../utils/format';

const BUTTON_VARIANTS = {
  primary:
    'bg-linear-to-r from-brand-600 via-indigo-600 to-violet-600 text-white shadow-lg shadow-brand-600/25 hover:shadow-xl hover:shadow-brand-600/35 hover:brightness-110',
  secondary: 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200',
  outline:
    'border border-slate-200 bg-white text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25',
  danger: 'bg-rose-600 text-white shadow-lg shadow-rose-600/20 hover:bg-rose-500',
  'danger-soft': 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25',
  success: 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-500',
  'success-soft': 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300',
  white: 'bg-white text-slate-900 shadow-lg hover:bg-slate-100',
};
const BUTTON_SIZES = {
  xs: 'h-7 gap-1 rounded-lg px-2.5 text-xs',
  sm: 'h-9 gap-1.5 rounded-xl px-3.5 text-sm',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-12 gap-2 rounded-2xl px-6 text-[15px]',
  icon: 'size-10 rounded-xl',
  'icon-sm': 'size-8 rounded-lg',
};

export function Button({ to, href, variant = 'primary', size = 'md', loading = false, icon: Icon, iconRight: IconRight, className, children, disabled, ...props }) {
  const cls = cn(
    'inline-flex shrink-0 select-none items-center justify-center font-semibold whitespace-nowrap transition-all duration-200 active:scale-[.97] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    className,
  );
  const iconCls = size === 'lg' ? 'size-5' : 'size-4';
  const content = (
    <>
      {loading ? <LoaderCircle className={cn(iconCls, 'animate-spin')} /> : Icon && <Icon className={cn(iconCls, 'shrink-0')} />}
      {children}
      {IconRight && <IconRight className={cn(iconCls, 'shrink-0')} />}
    </>
  );
  if (to) return <Link to={to} className={cls} {...props}>{content}</Link>;
  if (href) return <a href={href} className={cls} {...props}>{content}</a>;
  return (
    <button type="button" className={cls} disabled={disabled || loading} {...props}>
      {content}
    </button>
  );
}

const TONES = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/15 dark:bg-white/10 dark:text-slate-300',
  brand: 'bg-brand-50 text-brand-700 ring-brand-500/20 dark:bg-brand-500/15 dark:text-brand-300',
  violet: 'bg-violet-50 text-violet-700 ring-violet-500/20 dark:bg-violet-500/15 dark:text-violet-300',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 ring-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300',
  red: 'bg-rose-50 text-rose-700 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300',
  sky: 'bg-sky-50 text-sky-700 ring-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300',
  pink: 'bg-pink-50 text-pink-700 ring-pink-500/20 dark:bg-pink-500/15 dark:text-pink-300',
  glass: 'bg-white/10 text-white ring-white/20 backdrop-blur dark:bg-white/10 dark:text-white',
};
const DOTS = { slate: 'bg-slate-400', brand: 'bg-brand-500', violet: 'bg-violet-500', green: 'bg-emerald-500', amber: 'bg-amber-500', red: 'bg-rose-500', sky: 'bg-sky-500', pink: 'bg-pink-500' };

export function Badge({ tone = 'slate', dot = false, icon: Icon, className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset', TONES[tone], className)}>
      {dot && <span className={cn('size-1.5 rounded-full', DOTS[tone])} />}
      {Icon && <Icon className="size-3.5" />}
      {children}
    </span>
  );
}

export const Card = ({ className, ...props }) => <div className={cn('card', className)} {...props} />;

export function Spinner({ className }) {
  return <LoaderCircle className={cn('size-6 animate-spin text-brand-600 dark:text-brand-400', className)} />;
}

export function PageLoader({ label = 'Đang tải dữ liệu...' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 animate-ping rounded-2xl bg-brand-500/20" />
        <div className="relative grid size-14 place-items-center rounded-2xl bg-linear-to-br from-brand-600 to-fuchsia-500 shadow-lg shadow-brand-600/30">
          <LoaderCircle className="size-7 animate-spin text-white" />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
    </div>
  );
}

export const Skeleton = ({ className }) => <div className={cn('skeleton', className)} />;

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 px-6 py-14 text-center dark:border-white/10', className)}>
      {Icon && (
        <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-linear-to-br from-brand-50 to-violet-100 text-brand-600 ring-1 ring-brand-100 dark:from-brand-500/15 dark:to-violet-500/10 dark:text-brand-300 dark:ring-white/10">
          <Icon className="size-8" />
        </div>
      )}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-500',
  'from-sky-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-500',
  'from-fuchsia-500 to-purple-600',
  'from-cyan-500 to-blue-600',
  'from-lime-500 to-emerald-600',
];
const AVATAR_SIZES = { xs: 'size-6 text-[10px]', sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg', xl: 'size-20 text-2xl' };

export function Avatar({ name = '', size = 'md', className, ring = false }) {
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <span
      title={name}
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full bg-linear-to-br font-bold text-white',
        AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length],
        AVATAR_SIZES[size],
        ring && 'ring-2 ring-white dark:ring-slate-900',
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function ProgressBar({ value = 0, className, size = 'md', tone = 'brand', showLabel = false }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const bar = {
    brand: 'from-brand-500 to-violet-500',
    green: 'from-emerald-500 to-teal-400',
    amber: 'from-amber-500 to-orange-400',
  }[v === 100 ? 'green' : tone];
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className={cn('w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10', size === 'sm' ? 'h-1.5' : 'h-2.5')}>
        <div className={cn('h-full rounded-full bg-linear-to-r transition-all duration-700', bar)} style={{ width: `${v}%` }} />
      </div>
      {showLabel && <span className="w-10 shrink-0 text-right text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">{v}%</span>}
    </div>
  );
}

export function ProgressRing({ value = 0, size = 64, stroke = 7, className, children }) {
  const id = `ring${useId().replace(/[^\w-]/g, '')}`;
  const v = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn('relative inline-grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={v === 100 ? '#10b981' : '#6366f1'} />
            <stop offset="100%" stopColor={v === 100 ? '#14b8a6' : '#c026d3'} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-200 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          stroke={`url(#${id})`}
          strokeDasharray={c}
          strokeDashoffset={c - (v / 100) * c}
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children ?? <span className="text-sm font-bold text-slate-900 dark:text-white">{Math.round(v)}%</span>}</div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div className={cn('flex gap-1 overflow-x-auto rounded-2xl bg-slate-100/80 p-1 scrollbar-none dark:bg-white/5', className)}>
      {tabs.map(({ key, label, icon: Icon, count }) => {
        const active = key === value;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={cn(
              'flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-all',
              active ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white',
            )}
          >
            {Icon && <Icon className={cn('size-4', active && 'text-brand-600 dark:text-brand-400')} />}
            {label}
            {count !== undefined && (
              <span className={cn('rounded-full px-1.5 py-px text-[11px] tabular-nums', active ? 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300' : 'bg-slate-200/80 dark:bg-white/10')}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Pagination({ pagination, onChange, className }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages } = pagination;
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== '…') pages.push('…');
  }
  const btn = 'grid size-9 place-items-center rounded-xl text-sm font-semibold transition-colors';
  return (
    <nav className={cn('flex items-center justify-center gap-1.5', className)}>
      <button type="button" className={cn(btn, 'text-slate-500 hover:bg-white disabled:opacity-40 dark:hover:bg-white/10')} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Trang trước">
        <ChevronLeft className="size-4" />
      </button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={`e${i}`} className="px-1 text-slate-400">…</span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={cn(btn, p === page ? 'bg-linear-to-br from-brand-600 to-violet-600 text-white shadow-md shadow-brand-600/30' : 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/10')}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className={cn(btn, 'text-slate-500 hover:bg-white disabled:opacity-40 dark:hover:bg-white/10')} disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Trang sau">
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}

const STAT_TONES = {
  brand: 'from-brand-500 to-violet-500 shadow-brand-500/30',
  green: 'from-emerald-500 to-teal-500 shadow-emerald-500/30',
  amber: 'from-amber-500 to-orange-500 shadow-amber-500/30',
  pink: 'from-pink-500 to-rose-500 shadow-pink-500/30',
  sky: 'from-sky-500 to-cyan-500 shadow-sky-500/30',
  violet: 'from-violet-500 to-fuchsia-500 shadow-violet-500/30',
};

export function StatCard({ icon: Icon, label, value, hint, tone = 'brand', className, style }) {
  return (
    <div className={cn('card group relative overflow-hidden p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg', className)} style={style}>
      <div className={cn('pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-linear-to-br opacity-[0.08] transition-transform duration-500 group-hover:scale-125', STAT_TONES[tone])} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white">{value}</p>
        </div>
        <div className={cn('grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br text-white shadow-lg', STAT_TONES[tone])}>
          <Icon className="size-6" />
        </div>
      </div>
      {hint && <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, description, actions, eyebrow, className }) {
  return (
    <div className={cn('mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0 animate-fade-up">
        {eyebrow && <div className="mb-2 text-sm font-semibold text-brand-600 dark:text-brand-400">{eyebrow}</div>}
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 text-[15px] text-slate-500 dark:text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ title, action, icon: Icon, className }) {
  return (
    <div className={cn('mb-4 flex items-center justify-between gap-3', className)}>
      <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
        {Icon && <Icon className="size-5 text-brand-600 dark:text-brand-400" />}
        {title}
      </h2>
      {action}
    </div>
  );
}
