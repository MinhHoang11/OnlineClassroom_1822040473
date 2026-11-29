// Thông báo nổi góc màn hình (đọc từ Redux ui.toasts)
import { CircleAlert, CircleCheck, Info, PartyPopper, X } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeToast } from '../store/uiSlice';
import { cn } from '../utils/cn';

const STYLES = {
  success: { icon: CircleCheck, cls: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400', bar: 'bg-emerald-500' },
  error: { icon: CircleAlert, cls: 'text-rose-600 bg-rose-100 dark:bg-rose-500/15 dark:text-rose-400', bar: 'bg-rose-500' },
  info: { icon: Info, cls: 'text-sky-600 bg-sky-100 dark:bg-sky-500/15 dark:text-sky-400', bar: 'bg-sky-500' },
  celebrate: { icon: PartyPopper, cls: 'text-fuchsia-600 bg-fuchsia-100 dark:bg-fuchsia-500/15 dark:text-fuchsia-300', bar: 'bg-linear-to-r from-brand-500 to-fuchsia-500' },
};

function ToastItem({ toast }) {
  const dispatch = useDispatch();
  const style = STYLES[toast.type] || STYLES.info;
  const Icon = style.icon;

  useEffect(() => {
    const t = setTimeout(() => dispatch(removeToast(toast.id)), toast.duration);
    return () => clearTimeout(t);
  }, [dispatch, toast.id, toast.duration]);

  return (
    <div className="pointer-events-auto relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-4 pr-10 shadow-xl shadow-slate-900/10 backdrop-blur animate-slide-in dark:border-white/10 dark:bg-slate-900/95">
      <div className="flex gap-3">
        <div className={cn('grid size-9 shrink-0 place-items-center rounded-xl', style.cls)}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 pt-0.5">
          {toast.title && <p className="text-sm font-bold text-slate-900 dark:text-white">{toast.title}</p>}
          <p className={cn('text-sm text-slate-600 dark:text-slate-300', !toast.title && 'pt-1')}>{toast.message}</p>
        </div>
      </div>
      <button type="button" onClick={() => dispatch(removeToast(toast.id))} className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10" aria-label="Đóng thông báo">
        <X className="size-4" />
      </button>
      <div className={cn('absolute bottom-0 left-0 h-0.5', style.bar)} style={{ animation: `toast-progress ${toast.duration}ms linear forwards` }} />
    </div>
  );
}

export default function Toaster() {
  const toasts = useSelector((s) => s.ui.toasts);
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[80] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      <style>{'@keyframes toast-progress{from{width:100%}to{width:0}}'}</style>
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
