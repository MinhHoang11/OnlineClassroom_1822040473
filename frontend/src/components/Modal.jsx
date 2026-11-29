// Hộp thoại (modal) và hộp xác nhận dùng chung qua React Context
import { TriangleAlert, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../utils/cn';
import { Button } from './ui';

const SIZES = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

export function Modal({ open, onClose, title, description, icon: Icon, size = 'md', children, footer, className }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeRef.current?.();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-[3px] animate-fade-in" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl ring-1 ring-black/5 animate-scale-in sm:rounded-3xl dark:bg-slate-900 dark:ring-white/10',
          SIZES[size],
          className,
        )}
      >
        {(title || Icon) && (
          <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5 dark:border-white/5">
            {Icon && (
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-brand-500 to-violet-500 text-white shadow-lg shadow-brand-500/25">
                <Icon className="size-5" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold">{title}</h3>
              {description && <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>}
            </div>
            <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10" aria-label="Đóng">
              <X className="size-5" />
            </button>
          </div>
        )}
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-white/5 dark:bg-white/[0.02]">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

const ConfirmContext = createContext(() => Promise.resolve(false));

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        setState({ confirmText: 'Xác nhận', tone: 'danger', ...options, resolve });
      }),
    [],
  );

  const close = (result) => {
    state?.resolve(result);
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={Boolean(state)} onClose={() => close(false)} size="sm">
        {state && (
          <div className="flex flex-col items-center py-2 text-center">
            <div className={cn('mb-4 grid size-14 place-items-center rounded-2xl', state.tone === 'danger' ? 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400' : 'bg-brand-100 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300')}>
              {state.icon ? <state.icon className="size-7" /> : <TriangleAlert className="size-7" />}
            </div>
            <h3 className="text-lg font-bold">{state.title}</h3>
            {state.message && <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{state.message}</p>}
            <div className="mt-6 grid w-full grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => close(false)}>
                Hủy
              </Button>
              <Button variant={state.tone === 'danger' ? 'danger' : 'primary'} onClick={() => close(true)}>
                {state.confirmText}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </ConfirmContext.Provider>
  );
}

export const useConfirm = () => useContext(ConfirmContext);
