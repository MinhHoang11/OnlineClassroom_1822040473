// Thành phần form: ô nhập, chọn, vùng kéo thả tệp...
import { ChevronDown, Eye, EyeOff, FileText, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { formatSize } from '../utils/format';

export const inputClass =
  'block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 disabled:cursor-not-allowed disabled:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-brand-400';

export function Field({ label, hint, error, required, children, className, htmlFor }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p> : hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

export function Input({ className, icon: Icon, error, ...props }) {
  if (!Icon) return <input className={cn(inputClass, error && 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15', className)} {...props} />;
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input className={cn(inputClass, 'pl-10', error && 'border-rose-400', className)} {...props} />
    </div>
  );
}

export function PasswordInput({ className, icon: Icon, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />}
      <input type={show ? 'text' : 'password'} className={cn(inputClass, Icon && 'pl-10', 'pr-11', className)} {...props} />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setShow((s) => !s)}
        className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10"
        aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export const Textarea = ({ className, ...props }) => <textarea spellCheck={false} className={cn(inputClass, 'min-h-28 resize-y leading-relaxed', className)} {...props} />;

export function Select({ className, children, ...props }) {
  return (
    <div className={cn('relative', className)}>
      <select className={cn(inputClass, 'appearance-none pr-10')} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

// Nhóm nút chọn một (thay cho radio)
export function Segmented({ options, value, onChange, className, size = 'md' }) {
  return (
    <div className={cn('inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/5', className)}>
      {options.map((o) => {
        const active = o.value === value;
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              'flex items-center gap-1.5 rounded-lg font-semibold transition-all',
              size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm',
              active ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white',
            )}
          >
            {Icon && <Icon className={cn('size-4', active && (o.iconClass || 'text-brand-600 dark:text-brand-400'))} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Switch({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-white/15')}
      >
        <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-5')} />
      </button>
      <span>
        <span className="block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>
        {description && <span className="block text-xs text-slate-500 dark:text-slate-400">{description}</span>}
      </span>
    </label>
  );
}

// Vùng kéo thả tệp; existing = tệp đã có trên server (khi sửa)
export function FileDropzone({ file, onChange, accept, hint, existing, onRemoveExisting, compact = false }) {
  const ref = useRef(null);
  const [over, setOver] = useState(false);
  const pick = (f) => f && onChange(f);

  if (file || existing) {
    const name = file ? file.name : existing.originalName;
    const size = file ? file.size : existing.size;
    return (
      <div className="flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50/60 p-3 dark:border-brand-500/30 dark:bg-brand-500/10">
        <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm dark:bg-slate-900 dark:text-brand-300">
          <FileText className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800 dark:text-white">{name}</p>
          <p className="text-xs text-slate-500">{formatSize(size)}{!file && ' · tệp hiện tại'}</p>
        </div>
        <button type="button" className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300" onClick={() => ref.current?.click()}>
          Đổi tệp
        </button>
        {(file || onRemoveExisting) && (
          <button
            type="button"
            className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-rose-600 dark:hover:bg-white/10"
            onClick={() => (file ? onChange(null) : onRemoveExisting())}
            aria-label="Bỏ tệp"
          >
            <X className="size-4" />
          </button>
        )}
        <input ref={ref} type="file" accept={accept} hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => ref.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' && ref.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        pick(e.dataTransfer.files?.[0]);
      }}
      className={cn(
        'group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-all',
        compact ? 'px-4 py-5' : 'px-6 py-9',
        over ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-slate-200 hover:border-brand-400 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5',
      )}
    >
      <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-linear-to-br from-brand-500 to-violet-500 text-white shadow-lg shadow-brand-500/30 transition-transform group-hover:-translate-y-1">
        <UploadCloud className="size-6" />
      </div>
      <p className="text-sm font-semibold text-slate-800 dark:text-white">
        Kéo thả tệp vào đây hoặc <span className="text-brand-600 dark:text-brand-400">chọn tệp</span>
      </p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
